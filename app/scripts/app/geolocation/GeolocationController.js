'use strict';

angular.module('GeolocationModule')
    .controller('GeolocationController', [
        '$scope',
        '$uibModal',
        'toastr',
        'geolocationService',
        function ($scope, $uibModal, toastr, GeoLocationService) {
            $scope.geolocations = [];

            // Load all geolocations
            $scope.loadGeoLocations = function () {
                GeoLocationService.load(true).then(function (data) {
                    $scope.geolocations = data;
                });
            };

            // Open the modal to add a new geolocation
            $scope.openAddGeoLocationModal = function () {
                var modalInstance = $uibModal.open({
                    templateUrl: 'tmpls/geolocation/partials/addGeolocationModal.html',
                    controller: 'AddGeoLocationModalController'
                });

                modalInstance.result
                .then(function (newGeoLocation) {
                    $scope.loadGeoLocations();
                    toastr.success(`Geolocation '${newGeoLocation.place}' was created successfully.`);
                })
                .catch(function(error){
                    toastr.error(error.data.message);
                });
            };

            // Hide or show a geolocation on the websites; put the checkbox back if the update fails
            $scope.toggleHide = function (geo) {
                var hide = geo.hideOnWebsite;
                GeoLocationService.setHideOnWebsite(geo.id, hide)
                    .then(function (data) {
                        toastr.success(data.data.message);
                    })
                    .catch(function (error) {
                        geo.hideOnWebsite = !hide;
                        var message = error.data && error.data.message;
                        toastr.error(message || 'Could not update the geolocation.');
                    });
            };

            // Delete a geolocation
            $scope.deleteGeoLocation = function (id, place) {
                GeoLocationService.delete(id, place)
                    .then(function (data) {
                        $scope.loadGeoLocations();
                        toastr.success(data.data.message);
                    })
                    .catch(function (error) {
                        toastr.error(error.data.message);
                    });
            };

            // Initialize the data
            $scope.loadGeoLocations();
        }])
    .controller('AddGeoLocationModalController', [
        '$scope',
        'toastr',
        '$uibModalInstance',
        'geolocationService',
        function ($scope, toastr, $uibModalInstance, GeoLocationService) {
            $scope.newGeoLocation = {};

            $scope.addGeoLocation = function () {
                if ($scope.newGeoLocation.place && $scope.newGeoLocation.region) {
                    GeoLocationService.add($scope.newGeoLocation)
                        .then(function () {
                            $uibModalInstance.close($scope.newGeoLocation);
                        })
                        .catch(function(error){
                            toastr.error(error.data.message);
                        });
                }
            };

            $scope.cancel = function () {
                $uibModalInstance.dismiss('cancel');
            };
        }]);
