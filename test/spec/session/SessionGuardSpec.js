'use strict';

describe('Module: SessionModule: Factory: sessionGuard', function () {
  var sessionGuard, $localStorage, $state, toastr, $timeout, $rootScope;

  beforeEach(function () {
    angular.mock.module('SessionModule', function ($provide) {
      // spyOn rather than jasmine.createSpy: the build's jshint config does not know the jasmine global.
      var state = {go: function () {}};
      var toastr = {error: function () {}, info: function () {}};
      spyOn(state, 'go');
      spyOn(toastr, 'error');
      spyOn(toastr, 'info');
      $provide.value('$state', state);
      $provide.value('toastr', toastr);
    });
    angular.mock.inject(function (_sessionGuard_, _$localStorage_, _$state_, _toastr_, _$timeout_, _$rootScope_) {
      sessionGuard = _sessionGuard_;
      $localStorage = _$localStorage_;
      $state = _$state_;
      toastr = _toastr_;
      $timeout = _$timeout_;
      $rootScope = _$rootScope_;
    });
    $localStorage.isAuthenticated = true;
    $localStorage.token = 'abc';
    $localStorage.email = 'lex@example.com';
  });

  it('ends the session on a 401 and shows the API message', function () {
    sessionGuard.responseError({status: 401, data: {message: 'This account has been disabled.'}}).catch(angular.noop);
    $timeout.flush();

    expect($localStorage.isAuthenticated).toBeUndefined();
    expect($localStorage.token).toBeUndefined();
    expect($state.go).toHaveBeenCalledWith('login');
    expect(toastr.error).toHaveBeenCalledWith('This account has been disabled.');
  });

  it('logs out once for concurrent 401s', function () {
    sessionGuard.responseError({status: 401, data: {}}).catch(angular.noop);
    sessionGuard.responseError({status: 401, data: {}}).catch(angular.noop);
    $timeout.flush();

    expect($state.go.calls.count()).toBe(1);
    expect(toastr.error.calls.count()).toBe(1);
    expect(toastr.error).toHaveBeenCalledWith('Your session has ended. Please log in again.');
  });

  it('ignores a 401 when nobody is logged in, such as a failed login', function () {
    delete $localStorage.isAuthenticated;

    sessionGuard.responseError({status: 401, data: {message: 'This account has been disabled.'}}).catch(angular.noop);
    // Since AngularJS 1.7 $timeout.verifyNoPendingTasks() also counts pending $q callbacks; only timeouts matter here.
    angular.mock.inject(function ($verifyNoPendingTasks) { $verifyNoPendingTasks('$timeout'); });

    expect($state.go).not.toHaveBeenCalled();
  });

  it('ignores other errors', function () {
    sessionGuard.responseError({status: 403, data: {}}).catch(angular.noop);

    expect($localStorage.isAuthenticated).toBe(true);
  });

  it('passes the rejection on', function () {
    var rejected;
    sessionGuard.responseError({status: 500}).catch(function (r) { rejected = r; });
    $rootScope.$digest();

    expect(rejected.status).toBe(500);
  });
});
