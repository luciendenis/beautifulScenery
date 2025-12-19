class Randomizer {
  constructor() {}
  static Simple(config){
    return config == null ? null : config.min + Math.random()*config.random;
  }
  static Scaled(config, scale){
    return config == null ? null : config.min + scale*(config.max-config.min) + Math.random()*config.random;
  }
}
