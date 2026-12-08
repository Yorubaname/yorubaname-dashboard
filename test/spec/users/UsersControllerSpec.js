'use strict';

describe('Module: UsersModule: Controller: userListCtrl', function () {
  var $scope;
  var usersService;
  var users;
  var meta;
  var postResponse;

  function syncPromise(data) {
    return {
      success: function (callback) {
        callback(data);
        return this;
      },
      error: function () {
        return this;
      }
    };
  }

  function daysAgo(days) {
    return new Date(Date.now() - days * 86400000).toISOString();
  }

  beforeEach(function () {
    users = [];
    for (var i = 0; i < 51; i++) {
      users.push({email: 'user' + i + '@example.com'});
    }
    meta = {totalUsers: 51, disableAfterDays: 14};
    postResponse = {message: '1 user(s) disabled.'};
    angular.mock.module('UsersModule');
    angular.mock.inject(function ($rootScope, $controller) {
      $rootScope.logged_in_user = {email: 'User5@Example.com'};
      $scope = $rootScope.$new();
      usersService = {
        // A fresh copy per call, as a real refetch returns new objects.
        getUsers: function () { return syncPromise(angular.copy(users)); },
        getMeta: function () { return syncPromise(meta); },
        disableUsers: function () { return syncPromise(postResponse); },
        enableUsers: function () { return syncPromise(postResponse); }
      };
      spyOn(usersService, 'getUsers').and.callThrough();
      spyOn(usersService, 'disableUsers').and.callThrough();

      $controller('userListCtrl', {
        $scope: $scope,
        usersService: usersService,
        $window: {}
      });
    });
  });

  it('loads the full user list for client-side pagination', function () {
    expect(usersService.getUsers.calls.count()).toBe(1);
    expect(usersService.getUsers).toHaveBeenCalledWith();
    expect($scope.usersList.length).toBe(51);
    expect($scope.pagination.current).toBe(1);
  });

  it('orders enabled users first, then most recently active here', function () {
    var ordered = $scope.orderUsers([
      {email: 'd@example.com', disabled: true, lastActive: {Yoruba: daysAgo(0)}},
      {email: 'old@example.com', lastActive: {Yoruba: daysAgo(10)}},
      {email: 'never@example.com'},
      {email: 'new@example.com', lastActive: {Yoruba: daysAgo(0.04), YorubaWord: daysAgo(20)}},
      {email: 'other@example.com', lastActive: {YorubaWord: daysAgo(0)}}
    ]);

    expect(ordered.map(function (u) { return u.email; })).toEqual([
      'new@example.com', 'old@example.com', 'never@example.com', 'other@example.com', 'd@example.com'
    ]);
  });

  function tick(email) {
    $scope.usersList.filter(function (u) { return u.email === email; })[0].isSelected = true;
  }

  it('selectedEmails returns only ticked rows', function () {
    tick('user3@example.com');
    tick('user7@example.com');

    expect($scope.selectedEmails().sort()).toEqual(['user3@example.com', 'user7@example.com']);
  });

  it('toggleAll ticks only the users passed in', function () {
    $scope.toggleAll(true, [$scope.usersList[0], $scope.usersList[1]]);

    expect($scope.selectedEmails().length).toBe(2);
  });

  it('toggleAll never selects the logged-in admin, whatever the email casing', function () {
    $scope.toggleAll(true, $scope.usersList);

    expect($scope.selectedEmails().length).toBe(50);
    expect($scope.selectedEmails()).not.toContain('user5@example.com');
  });

  it('disableSelected posts the selected emails, then refetches and clears the selection', function () {
    tick('user3@example.com');

    $scope.disableSelected();

    expect(usersService.disableUsers).toHaveBeenCalledWith(['user3@example.com']);
    expect(usersService.getUsers.calls.count()).toBe(2);
    expect($scope.selectedEmails()).toEqual([]);
  });

  it('recentWindowMinutes comes from meta.disableAfterDays', function () {
    expect($scope.recentWindowMinutes).toBe(20160);
  });
});
