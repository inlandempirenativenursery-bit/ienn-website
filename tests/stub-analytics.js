// Keep e2e runs hermetic: answer third-party analytics locally so tests never call the real
// script or send localhost page views to a dashboard.
// - Cloudflare Web Analytics (already live): cloudflareinsights.com
// - GoatCounter (visit-count.js): gc.zgo.at and *.goatcounter.com
module.exports = async function stubAnalytics(ctx) {
  await ctx.route(/cloudflareinsights\.com/, r => r.fulfill({ status: /beacon\.min\.js/.test(r.request().url()) ? 200 : 204,
    contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: '' }));
  await ctx.route(/gc\.zgo\.at|goatcounter\.com/, r => r.fulfill({ status: /count\.js/.test(r.request().url()) ? 200 : 204,
    contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: 'window.goatcounter=window.goatcounter||{count:function(){}};' }));
};
