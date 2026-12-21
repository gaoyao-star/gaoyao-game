const fs = require("fs");

module.exports = function(eleventyConfig) {
  // 读取根目录 items.json，模板里用 items.items 访问
  eleventyConfig.addGlobalData("items", () => {
    return JSON.parse(fs.readFileSync("items.json", "utf8"));
  });

  // 原样复制静态资源到最终生成目录
  eleventyConfig.addPassthroughCopy("style.css");
  eleventyConfig.addPassthroughCopy("home.css");
  eleventyConfig.addPassthroughCopy("app.js");
  eleventyConfig.addPassthroughCopy("home.js");
  eleventyConfig.addPassthroughCopy("sw.js");
  eleventyConfig.addPassthroughCopy("manifest.json");
  eleventyConfig.addPassthroughCopy("items.json");
  eleventyConfig.addPassthroughCopy("icons");
  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy("thumbs");
  eleventyConfig.addPassthroughCopy("sitemap.xml");
  
  eleventyConfig.ignores.add("_site/**");
  eleventyConfig.ignores.add("node_modules/**");
  eleventyConfig.ignores.add("package.json");
  eleventyConfig.ignores.add("package-lock.json");
  eleventyConfig.ignores.add(".eleventy.js");
  eleventyConfig.ignores.add("README.md");

  return {
    dir: {
      input: ".",
      output: "_site"
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
};
