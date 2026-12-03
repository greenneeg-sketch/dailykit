const {withDangerousMod,withXcodeProject,IOSConfig}=require('expo/config-plugins');
const fs=require('fs');const path=require('path');
module.exports=function withOfflineTools(config){
 config=withDangerousMod(config,['android',async cfg=>{const source=path.join(cfg.modRequest.projectRoot,'assets/offline_tools.zip'),target=path.join(cfg.modRequest.platformProjectRoot,'app/src/main/assets/offline_tools.zip');fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(source,target);return cfg;}]);
 config=withXcodeProject(config,cfg=>{const source=path.join(cfg.modRequest.projectRoot,'assets/offline_tools.zip');if(!fs.existsSync(source))throw Error('Run npm run prepare:offline first');IOSConfig.XcodeUtils.ensureGroupRecursively(cfg.modResults,'Resources');IOSConfig.XcodeUtils.addResourceFileToGroup({filepath:path.relative(cfg.modRequest.platformProjectRoot,source),groupName:'Resources',project:cfg.modResults,isBuildFile:true,verbose:true});return cfg;});
 return config;
};
