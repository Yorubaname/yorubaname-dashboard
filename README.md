# dashboardapp

## Yorubaname Dashboard App

The Yorubaname Dashboard application is a stand alone AngularJs that interacts with the backend services.

To function, it needs to be able to send requests to a running backend. The backend source and
the instructions on how to run it can be found here https://github.com/Yorubaname/yorubaname-website

### Prerequisites

1. Clone the project
2. Install Nodejs
3. Install npm
4. Install bower
6. cd into the directory where `Gruntfile.js` is located
5. run `npm install`
6. run `bower install`

The Yorubaname Dashboard can be ran in two ways:

1. Running directly from source (dev mode)
2. Running from bundled source (prod mode)

### Running directly from source (dev mode)
This mode is probably what you would use when developing. In this mode, the application is started and served using grunt. When
changes are made to the code, they are picked up automatically with the browser reloading. 

To start the application in this mode follow the following steps:
1. cd into the directory where Gruntfile.js is located
2. run `grunt serve` the application starts and would be available at http://localhost:9000


### Running from bundled source (prod mode)
This mode involves running the application from the result of building the source: minifying, uglifying etc 

Run the application in this mode to confirm that changes made does not break the build and the application still works as expected after the build process.

Follow the following steps to run the application from its built source

1. run `grunt devbuild` this would build the application and make it available in `./dist` folder
2. access the files in the `./dist` folder via an http server. An example of http server that can
be used is https://www.npmjs.com/package/http-server

### Caching on the server (YDICT-84)

The build fingerprints `scripts/`, `styles/` and the templates (bundled into `scripts.<hash>.js`), but browsers only pick up a new release if `index.html` is revalidated. The live servers run nginx and send no `Cache-Control`, so browsers guess and keep serving an old `index.html`, which is why users used to need "empty cache and hard reload" after a release.

[`deploy/nginx-cache.conf`](deploy/nginx-cache.conf) fixes that: fingerprinted files are cached for a year (`immutable`), and everything else (`index.html`, `404.html`, the unfingerprinted Bootstrap fonts) gets `Cache-Control: no-cache`, so it is revalidated on every load (a cheap 304 when unchanged).

Apply it to both nginx server blocks that serve this dashboard (`/var/www/dashboard-new/` for PROD and `/var/www/dashboard-staging/` for staging):

1. Copy the file to the server, for example `/etc/nginx/snippets/dashboard-cache.conf`.
2. Inside each server block add `include /etc/nginx/snippets/dashboard-cache.conf;`. The snippet's regex locations take over html, js, css and font requests from `location /`, and nothing set inside `location /` applies to them. So first move `root` and `index`, plus any `auth_basic` and security `add_header` lines (HSTS, X-Frame-Options and so on), from `location /` to the server block, or repeat them inside the snippet's two locations. Otherwise a staging password or a security header silently stops applying to `index.html` and the bundles.
3. Run `sudo nginx -t && sudo systemctl reload nginx`.
4. Check: `curl -sI https://dashboard.yorubaname.com/ | grep -i cache-control` prints `no-cache`.

Notes:
- Apply the snippet before, or together with, the first release that ships this change. Browsers that cached `index.html` before the snippet was in place keep their copy until their own guess expires, so editors may need one last hard reload after that release. After that, a normal reload is enough.
- `.htaccess` in `app/` is not used: nginx ignores it, and the deploy excludes it.
- Keep the deploy's `rsync` without `--delete`. Old fingerprinted files then stay on the server, so a tab that is still open on the previous release keeps working until it is reloaded.
