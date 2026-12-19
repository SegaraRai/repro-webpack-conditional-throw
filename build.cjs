const webpack = require("webpack");

webpack({ mode: "production", entry: "./entry.js" }, (error, stats) => {
  if (error || stats.hasErrors()) throw error || Error(stats.toString());
});
