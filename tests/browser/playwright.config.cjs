const {defineConfig}=require('@playwright/test')
const ci=!!process.env.CI,port=8251
// SITE=https://… checks a published copy instead of the local files.
const site=process.env.SITE
module.exports=defineConfig({
 testDir:'.',testMatch:'*.spec.cjs',fullyParallel:true,workers:ci?3:4,retries:ci?1:0,forbidOnly:ci,timeout:90000,
 expect:{timeout:20000},
 reporter:ci?[['github'],['list'],['html',{open:'never'}]]:'list',
 use:{baseURL:site||`http://localhost:${port}/`,viewport:{width:1366,height:850},bypassCSP:false,actionTimeout:20000,screenshot:'only-on-failure',trace:ci?'on-first-retry':'off'},
 webServer:site?undefined:{command:`python3 -m http.server ${port}`,cwd:'../..',port,reuseExistingServer:!ci,stdout:'ignore',stderr:'ignore'}
})
