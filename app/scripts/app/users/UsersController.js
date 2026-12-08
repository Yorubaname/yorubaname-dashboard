'use strict';

/* Controllers */
angular.module('UsersModule').controller('userListCtrl', [
  '$scope',
  'usersService',
  '$window',
  'toastr',
  function ($scope, api, $window, toastr) {
    var DEFAULT_DISABLE_AFTER_DAYS = 14;
    // Activity on this dashboard decides ordering and the "Recently seen" badge.
    $scope.tenant = 'Yoruba';
    $scope.usersList = [];
    $scope.pagination = { current: 1 };
    $scope.recentWindowMinutes = DEFAULT_DISABLE_AFTER_DAYS * 1440;
    $scope.sort = function (keyname) {
      $scope.sortKey = keyname;
      //set the sortKey to the param passed
      $scope.reverse = !$scope.reverse;  //if true make it false and vice versa
    };

    function lastActiveTime(user) {
      var at = user.lastActive && user.lastActive[$scope.tenant];
      return at ? new Date(at).getTime() : -Infinity;
    }

    // Enabled users first, then the most recently active on this dashboard, then by email.
    $scope.orderUsers = function (list) {
      return list.slice().sort(function (a, b) {
        if (Boolean(a.disabled) !== Boolean(b.disabled))
          return a.disabled ? 1 : -1;
        var byActivity = lastActiveTime(b) - lastActiveTime(a);
        if (byActivity !== 0 && !isNaN(byActivity))
          return byActivity;
        return (a.email || '').localeCompare(b.email || '');
      });
    };

    $scope.fetch = function () {
      return api.getUsers().success(function (response) {
        $scope.usersList = $scope.orderUsers(response);
      });
    };

    $scope.selectedEmails = function () {
      return $scope.usersList.filter(function (user) {
        return user.isSelected;
      }).map(function (user) {
        return user.email;
      });
    };

    function isLoggedInUser(user) {
      var me = $scope.logged_in_user && $scope.logged_in_user.email;
      return Boolean(me) && (user.email || '').toLowerCase() === me.toLowerCase();
    }

    // The admin's own row is never selected: the API refuses a request that disables yourself.
    $scope.toggleAll = function (checked, matchingUsers) {
      (matchingUsers || []).forEach(function (user) {
        user.isSelected = Boolean(checked) && !isLoggedInUser(user);
      });
    };

    function changeSelected(call) {
      var emails = $scope.selectedEmails();
      if (!emails.length)
        return;
      return call(emails).success(function (resp) {
        toastr.success(resp && resp.message);
        $scope.allChecked = false;
        $scope.fetch();
      }).error(function (resp) {
        toastr.error(resp && resp.message || 'The users could not be updated. Try again.');
      });
    }

    $scope.disableSelected = function () {
      return changeSelected(api.disableUsers);
    };

    $scope.enableSelected = function () {
      return changeSelected(api.enableUsers);
    };

    $scope.delete = function (user) {
      if (!$window.confirm('Are you sure you want to delete this account?'))
        return;
      return api.deleteUser(user, function () {
        // remove from list
        $scope.usersList.splice($scope.usersList.indexOf(user), 1);
        $scope.usersListItems--;
      });
    };

    api.getMeta().success(function (meta) {
      if (meta && meta.disableAfterDays > 0)
        $scope.recentWindowMinutes = meta.disableAfterDays * 1440;
    });
    $scope.fetch();
  }
])  /*

    .controller('profileIndexCtrl', [
        '$scope',
        '$localStorage',
        'usersService',
        function ($scope, $localStorage, api) {
            api.getUser($localStorage.id).success(function(user){
                $scope.user = user
            }).error(function(resp){
                console.log(resp)
            })
        }
    ]) */;
