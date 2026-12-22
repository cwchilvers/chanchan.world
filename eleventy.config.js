// Eleventy config: builds src/ into _site/ (what Cloudflare Pages deploys)
// Load a local .env file (if there is one) so `npm run serve` gets the
// Fourthwall token. On Cloudflare the variable comes from project settings.
try { process.loadEnvFile(); } catch {}

export default function (eleventyConfig) {
    // Files copied to the site as-is
    eleventyConfig.addPassthroughCopy("src/images");
    eleventyConfig.addPassthroughCopy("src/audio");
    eleventyConfig.addPassthroughCopy("src/styles");
    eleventyConfig.addPassthroughCopy("src/scripts");

    // Lyrics are read by src/_data/lyrics.js, not published on their own;
    // rebuild when they change during `npm run serve`
    eleventyConfig.ignores.add("src/lyrics/**");
    eleventyConfig.addWatchTarget("src/lyrics/");
}

export const config = {
    dir: {
        input: "src",
        output: "_site"
    },
    templateFormats: ["njk"]
};
