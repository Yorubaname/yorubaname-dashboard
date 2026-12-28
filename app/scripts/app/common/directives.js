'use strict';
/* Directives */
angular.module('CommonModule')  // change page title
.directive('updateTitle', [
  '$rootScope',
  function ($rootScope) {
    return {
      link: function (scope, element) {
        var listener = function (event, toState) {
          var title = `${$rootScope.siteDisplayName} Admin`;
          if (toState.page_title) {
            title = toState.page_title;
          }
          element.text(title);
        };
        $rootScope.$on('$stateChangeStart', listener);
      }
    };
  }
])  // show/hide side menu
.directive('menuToggle', [
  '$rootScope',
  '$localStorage',
  '$window',
  '$timeout',
  function ($rootScope, $localStorage, $window, $timeout) {
    return {
      restrict: 'E',
      template: '<span class="menu_toggle" ng-click="toggleSidebar()"><span class="icon_menu_toggle" ><i class="arrow_carrot-2left" ng-class="sideNavCollapsed ? \'hide\' : \'\'"></i><i class="arrow_carrot-2right" ng-class="sideNavCollapsed ? \'\' : \'hide\'"></i></span></span>',
      link: function (scope) {
        var mobileView = 992;
        $rootScope.getWidth = function () {
          return window.innerWidth;
        };
        $rootScope.$watch($rootScope.getWidth, function (newValue) {
          if (newValue >= mobileView) {
            if (angular.isDefined($localStorage.sideNavCollapsed)) {
              if ($localStorage.sideNavCollapsed === false) {
                $rootScope.sideNavCollapsed = false;
              } else {
                $rootScope.sideNavCollapsed = true;
              }
            } else {
              $rootScope.sideNavCollapsed = false;
            }
          } else {
            $rootScope.sideNavCollapsed = true;
          }
          $timeout(function () {
            $(window).resize();
          });
        });
        scope.toggleSidebar = function () {
          $rootScope.sideNavCollapsed = !$rootScope.sideNavCollapsed;
          $localStorage.sideNavCollapsed = $rootScope.sideNavCollapsed;
          if (!$rootScope.fixedLayout) {
            if (window.innerWidth > 991) {
              $timeout(function () {
                $(window).resize();
              });
            }
          }
          if (!$rootScope.sideNavCollapsed && !$rootScope.topMenuAct) {
            $rootScope.createScrollbar();
          } else {
            $rootScope.destroyScrollbar();
          }
        };
      }
    };
  }
])  // update datatables fixedHeader position
.directive('updateFixedHeaders', [
  '$window',
  function ($window) {
    return function (scope, element) {
      var w = angular.element($window);
      scope.getElDimensions = function () {
        return {
          'w': element.width(),
          'h': element.height()
        };
      };
      scope.$watch(scope.getElDimensions, function () {
        if (typeof oFH !== 'undefined') {
          oFH._fnUpdateClones(true);
          oFH._fnUpdatePositions();
        }
      }, true);
      w.bind('resize', function () {
        scope.$apply();
      });
    };
  }
])  // ng-repeat after render callback
.directive('onLastRepeat', [
  '$timeout',
  function ($timeout) {
    return function (scope, element, attrs) {
      if (!scope.$last)
        return false;
      /*var footableTable = element.parents('table')

            if ( footableTable.length ) 
                
            scope.$evalAsync(function(){
                if (! footableTable.hasClass('footable-loaded')) {
                    footableTable.footable()
                }
                footableTable.trigger('footable_initialized')
                footableTable.trigger('footable_resize')
                footableTable.data('footable').redraw()
            })*/
      if (scope.$last) {
        $timeout(function () {
          scope.$emit('onRepeatLast', element, attrs);
        });
      }
    };
  }
])  // add width/height properities to Image
.directive('addImageProp', function () {
  return {
    restrict: 'A',
    link: function (scope, elem) {
      elem.on('load', function () {
        var w = !scope.isHighDensity() ? $(this).width() : $(this).width() / 2, h = !scope.isHighDensity() ? $(this).height() : $(this).height() / 2;
        $(this).attr('width', w).attr('height', h);
      });
    }
  };
}).directive('avatar', [
  '$localStorage',
  function ($localStorage) {
    return {
      restrict: 'E',
      template: '<div class="user_avatar"></div>',
      link: function (scope, element, attrs) {
        var user = attrs.ngModel ? scope.$eval(attrs.ngModel) : $localStorage.user, name = user.username || user.email, letter = name.substr(0, 1).toUpperCase(), 
            div = attrs.size === 'large' ? $('<div style="width:80px; height:80px; color:#333; background:#c0c0c0; line-height:2; font-size:40px; display:inline-block; float:left; text-align:center; margin-right:15px;">' + letter + '</div>') : $('<div style="width:38px; height:auto; color:#fff; font-size:28px; float:left; display:inline-block; text-align:center;">' + letter + '</div>');
        element.html(div);
      }
    };
  }
])  /* Courtesy: Chris Tesene 
       http://christesene.com/angular-js-directive-to-allow-a-select-all-checkbox-also-provide-all-checked-and-none-checked-if-needed/
     */.directive('selectAllCheckbox', function () {
  return {
    replace: true,
    restrict: 'E',
    scope: { checkboxes: '=' },
    template: '<input type="checkbox" ng-model="master" ng-change="masterChange()">',
    controller: function ($scope, $element) {
      $scope.masterChange = function () {
        if ($scope.master) {
          angular.forEach($scope.checkboxes, function (cb) {
            cb.isSelected = true;
          });
        } else {
          angular.forEach($scope.checkboxes, function (cb) {
            cb.isSelected = false;
          });
        }
      };
      $scope.$watch('checkboxes', function () {
        var allSet = true, allClear = true;
        angular.forEach($scope.checkboxes, function (cb) {
          if (cb.isSelected) {
            allClear = false;
          } else {
            allSet = false;
          }
        });
        if ($scope.allselected !== undefined) {
          $scope.allselected = allSet;
        }
        if ($scope.allclear !== undefined) {
          $scope.allclear = allClear;
        }
        $element.prop('indeterminate', false);
        if (allSet) {
          $scope.master = true;
        } else if (allClear) {
          $scope.master = false;
        } else {
          $scope.master = false;
          $element.prop('indeterminate', true);
        }
      }, true);
    }
  };
}).directive('keyboard', function () {
  var focusableSelector = 'a[href], button, input, select, textarea, [tabindex]';

  // The next (or previous) element the Tab key would reach, in page order: visible, enabled,
  // not tabindex="-1", and not a key on a keyboard popup.
  function adjacentFocusable(from, forward) {
    var items = $(focusableSelector).filter(function () {
      var $item = $(this);
      return this.tabIndex >= 0 && !this.disabled && $item.is(':visible') &&
        $item.css('visibility') !== 'hidden' && !$item.closest('.ui-keyboard').length;
    });
    var index = items.index(from) + (forward ? 1 : -1);
    return index >= 0 && index < items.length ? items.eq(index) : null;
  }

  return {
    replace: true,
    restrict: 'EA',
    link: function (scope, element) {
      // The keyboard plugin cancels every Tab keydown on its field, so Tab can't leave it, and its
      // tabNavigation option skips selects and types a tab into textareas. This capture listener runs
      // before the plugin's: it closes the popup, keeping the text, and moves focus like Tab would.
      element[0].addEventListener('keydown', function (event) {
        if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) {
          return;
        }
        event.preventDefault();
        var keyboard = element.getkeyboard();
        if (keyboard && keyboard.isOpen) {
          keyboard.close(true);
        }
        var next = adjacentFocusable(element[0], !event.shiftKey);
        if (next) {
          next.focus();
        }
      }, true);

      element.keyboard({
        layout: 'custom',
        customLayout: {
          'normal': [
            'à á ǎ â è é ě ê',
            'ẹ̀ ẹ ẹ́ ẹ̌ ệ ì í ǐ î',
            'ò ó ǒ ô ọ̀ ọ ọ́ ọ̌ ộ',
            'ṣ ù ú ǔ û'
          ],
          'shift': [
            'Ň W Ĕ R T Ž Ú Å S D Í Ò',
            'Ý J Ŵ P Ț X Ç V Õ'
          ]
        },
        autoAccept: true,
        autoAcceptOnEsc: true,
        appendTo: 'body',
        usePreview: false
      });
    }
  };
});