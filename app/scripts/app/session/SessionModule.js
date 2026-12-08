'use strict';

/* Ends the dashboard session when the API stops accepting the stored credentials,
   for example because an admin disabled the account. */
angular.module('SessionModule', ['ngStorage']).factory('sessionGuard', [
  '$localStorage',
  '$q',
  '$injector',
  '$timeout',
  function ($localStorage, $q, $injector, $timeout) {
    var sessionKeys = ['isAuthenticated', 'role', 'username', 'email', 'id', 'token', 'baseUrl'];

    function clearSession() {
      sessionKeys.forEach(function (key) {
        delete $localStorage[key];
      });
      // $rootScope, $state and toastr are looked up lazily: they depend on $http, which depends on this interceptor.
      $injector.get('$rootScope').logged_in_user = null;
    }

    function endSession(message) {
      clearSession();
      $timeout(function () {
        $injector.get('$state').go('login');
        $injector.get('toastr').error(message || 'Your session has ended. Please log in again.');
      }, 200);
    }

    return {
      clearSession: clearSession,
      responseError: function (rejection) {
        // Only while logged in: a failed login is reported by the login form itself.
        // clearSession runs synchronously, so concurrent 401s after the first one are ignored.
        if (rejection && rejection.status === 401 && $localStorage.isAuthenticated) {
          endSession(rejection.data && rejection.data.message);
        }
        return $q.reject(rejection);
      }
    };
  }
]);
