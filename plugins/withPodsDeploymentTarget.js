const { withPodfile } = require('expo/config-plugins');

module.exports = function withPodsDeploymentTarget(config) {
  return withPodfile(config, (cfg) => {
    const marker = '# @generated withPodsDeploymentTarget';
    let contents = cfg.modResults.contents;
    if (contents.includes(marker)) return cfg;
    const snippet = [
      `    ${marker}`,
      `    installer.pods_project.targets.each do |t|`,
      `      t.build_configurations.each do |c|`,
      `        if c.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_f < 15.1`,
      `          c.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.1'`,
      `        end`,
      `      end`,
      `    end`,
    ].join('\n');
    contents = contents.replace(
      /post_install do \|installer\|/,
      (m) => `${m}\n${snippet}`
    );
    cfg.modResults.contents = contents;
    return cfg;
  });
};
