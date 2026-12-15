import gulp from "gulp";
import { deleteSync } from "del";

import include from "gulp-file-include";
import formatHtml from "gulp-format-html";

import less from "gulp-less";
import plumber from "gulp-plumber";
import postcss from "gulp-postcss";
import autoprefixer from "autoprefixer";
import sortMediaQueries from "postcss-sort-media-queries";
import minify from "gulp-csso";
import rename from "gulp-rename";

import terser from "gulp-terser";

import imagemin from "gulp-imagemin";
import imagemin_gifsicle from "imagemin-gifsicle";
import imagemin_mozjpeg from "imagemin-mozjpeg";
import imagemin_optipng from "imagemin-optipng";

import svgmin from "gulp-svgmin";
import svgstore from "gulp-svgstore";

import server from "browser-sync";

const resources = {
  html: "src/html/**/*.html",
  jsDev: "src/scripts/dev/**/*.js",
  jsVendor: "src/scripts/vendor/**/*.js",
  images: "src/assets/images/**/*.{png,jpg,jpeg,webp,gif,svg}",
  less: "src/styles/**/*.less",
  svgSprite: "src/assets/svg-sprite/*.svg",
  static: [
    "src/assets/favicons/**/*.*",
    "src/assets/fonts/**/*.{woff,woff2}",
    "src/assets/icons/**/*.*",
  ],
};


let watching = false;

function source(files, options) {
  const stream = gulp.src(files, options);
  return watching ? stream.pipe(plumber()) : stream;
}

function clean(done) {
  deleteSync(["dist"]);
  done();
}

function includeHtml() {
  return source("src/html/*.html")
    .pipe(
      include({
        prefix: "@@",
        basepath: "@file",
      })
    )
    .pipe(formatHtml())
    .pipe(gulp.dest("dist"));
}

function style() {
  return source("src/styles/styles.less")
    .pipe(less())
    .pipe(
      postcss([
        autoprefixer({ overrideBrowserslist: ["last 4 version"] }),
        sortMediaQueries({
          sort: "desktop-first",
        }),
      ])
    )
    .pipe(gulp.dest("dist/styles"))
    .pipe(minify())
    .pipe(rename("styles.min.css"))
    .pipe(gulp.dest("dist/styles"));
}

function js() {
  return source("src/scripts/dev/*.js")
    .pipe(
      include({
        prefix: "//@@",
        basepath: "@file",
      })
    )
    .pipe(gulp.dest("dist/scripts"))
    .pipe(terser())
    .pipe(
      rename(function (path) {
        path.basename += ".min";
      })
    )
    .pipe(gulp.dest("dist/scripts"));
}

function jsCopy() {
  return source(resources.jsVendor)
    .pipe(gulp.dest("dist/scripts"));
}

function copy() {
  return source(resources.static, {
      base: "src",
      encoding: false,
    })
    .pipe(gulp.dest("dist/"));
}

function images() {
  return source(resources.images, { encoding: false })
    .pipe(
      imagemin([
        imagemin_gifsicle({ interlaced: true }),
        imagemin_mozjpeg({ quality: 85, progressive: true }),
        imagemin_optipng({ optimizationLevel: 3 }),
      ])
    )
    .pipe(gulp.dest("dist/assets/images"));
}

function svgSprite() {
  return source(resources.svgSprite)
    .pipe(
      svgmin({
        js2svg: {
          pretty: true,
        },
      })
    )
    .pipe(
      svgstore({
        inlineSvg: true,
      })
    )
    .pipe(rename("symbols.svg"))
    .pipe(gulp.dest("dist/assets/icons"));
}

const build = gulp.series(
  clean,
  copy,
  includeHtml,
  style,
  js,
  jsCopy,
  images,
  svgSprite
);

function reloadServer(done) {
  server.reload();
  done();
}

function serve() {
  watching = true;
  server.init({
    server: "dist",
    open: false,
    notify: false,
  });
  gulp.watch(resources.html, gulp.series(includeHtml, reloadServer));
  gulp.watch(resources.less, gulp.series(style, reloadServer));
  gulp.watch(resources.jsDev, gulp.series(js, reloadServer));
  gulp.watch(resources.jsVendor, gulp.series(jsCopy, reloadServer));
  gulp.watch(resources.static, { delay: 500 }, gulp.series(copy, reloadServer));
  gulp.watch(
    resources.images,
    { delay: 500 },
    gulp.series(images, reloadServer)
  );
  gulp.watch(resources.svgSprite, gulp.series(svgSprite, reloadServer));
}

const start = gulp.series(build, serve);

export {
  clean,
  copy,
  includeHtml,
  style,
  js,
  jsCopy,
  images,
  svgSprite,
  build,
  serve,
  start,
};
