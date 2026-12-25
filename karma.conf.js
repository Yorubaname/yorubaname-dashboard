module.exports = function (config) {

    config.set({
        frameworks: ['jasmine'],
        basePath: '',
        // PhantomJS can't parse the app's ES2015 code (template literals, let); run headless Chrome instead.
        browsers: ['ChromeHeadlessNoSandbox'],
        customLaunchers: {
            ChromeHeadlessNoSandbox: {
                base: 'Chrome',
                flags: ['--headless', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=9222']
            }
        },
        logLevel: config.LOG_INFO,
        plugins: ['karma-jasmine', 'karma-chrome-launcher'],
        ngHtml2JsPreprocessor: {
            // strip app from the file path
            stripPrefix: 'app'
        },
        files: [
            'bower_components/jquery/dist/jquery.js',
            'bower_components/angular/angular.js',
            'bower_components/angular-mocks/angular-mocks.js',
            'bower_components/angular-animate/angular-animate.js',
            'bower_components/angular-sanitize/angular-sanitize.js',
            'bower_components/bootstrap/dist/js/bootstrap.js',
            'bower_components/angular-bootstrap/ui-bootstrap-tpls.js',
            'bower_components/angular-ui-router/release/angular-ui-router.js',
            'bower_components/angular-breadcrumb/release/angular-breadcrumb.js',
            'bower_components/es5-shim/es5-shim.js',
            'bower_components/angular-file-upload/angular-file-upload.js',
            'bower_components/angular-toastr/dist/angular-toastr.tpls.js',
            'bower_components/ngstorage/ngStorage.js',
            'bower_components/underscore/underscore-umd.js',
            'bower_components/ng-tags-input/ng-tags-input.min.js',
            'bower_components/angularUtils-pagination/dirPagination.js',
            'bower_components/jquery-ui/dist/jquery-ui.js',
            'bower_components/keyboard/dist/js/jquery.keyboard.min.js',
            'bower_components/keyboard/dist/layouts/keyboard-layouts-combined.min.js',
            'bower_components/keyboard/dist/layouts/keyboard-layouts-greywyvern.min.js',
            'bower_components/countUp.js/dist/countUp.min.js',
            'bower_components/bootstrap/dist/css/bootstrap.css',
            'bower_components/angular-toastr/dist/angular-toastr.css',
            'bower_components/ng-tags-input/ng-tags-input.min.css',
            'bower_components/keyboard/dist/css/keyboard.min.css',
            'app/scripts/app/*.js',
            'app/scripts/app/**/*Module.js',
            'app/scripts/app/**/*.js',
            'app/styles/**/*.css',
            'app/tmpls/**/*.html',
            'test/**/*.js'
        ]
    });

};