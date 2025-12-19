class WindManager {
  constructor(config) {
    this.config = config;
    this.windBurstArray = [];
    this.windToTheRight = true;
  }
  init(){
    this.updateSettings();
    for(let i = 0; i < window.innerWidth; i++){
      if(Math.random() < this.config.spawnFactor) this.createNewWindBurst(i);
    }
  }
  getWindAtCoords(coords){
    let speed = this.config.speed.base;
    this.windBurstArray.forEach((windBurst) => {
      let windBurstSpeed = windBurst.getWindAtX(coords.x);
      if(Math.abs(speed) < Math.abs(windBurstSpeed)) speed = windBurstSpeed;
    });
    return speed;
  }
  update(){
    if(Math.random() < this.config.spawnFactor) this.createNewWindBurst();
    this.windBurstArray.forEach((windBurst) => {
      windBurst.update();
    });
    this.clearWinds();
  }
  createNewWindBurst(x){
    let speed = (this.windToTheRight ? 1 : -1) * this.config.speed.burst;
    let span = this.config.span.min + Math.random()*this.config.span.random;
    let position = x == null || x == undefined ? speed > 0 ? -span/2 : window.innerWidth + span/2 : x;
    this.windBurstArray.push(new WindBurst(position, speed, span));
  }
  clearWinds(){
    this.windBurstArray = this.windBurstArray.filter(wba => (wba.xSpeed > 0 && (wba.xPosition - wba.xSpan/2) < window.innerWidth) || (wba.xSpeed < 0 && (wba.xPosition + wba.xSpan/2) > 0));
  }
  weakerWind(){
    if(this.config.speed.base > 0){
      this.config.speed.base -= 0.25;
      this.config.speed.burst -= 1.5;
      this.config.spawnFactor -= 0.005;
      this.updateSettings();
    }
  }
  strongerWind(){
    if(this.config.speed.base < 5){
      this.config.speed.base += 0.25;
      this.config.speed.burst += 1.5;
      this.config.spawnFactor += 0.005;
      this.updateSettings();
    }
  }
  changeDirection(){
    this.windToTheRight = !this.windToTheRight;
    this.updateSettings();
  }
  draw(context){
    this.windBurstArray.forEach((windBurst) => {
      windBurst.draw(context);
    });
  }
  updateSettings(){
    document.getElementById("windSettings").innerText = "Wind settings : constant " + this.config.speed.base + " px/frame, bursts : " + this.config.speed.burst + " px/frame, direction : " + (this.windToTheRight ? "right" : "left");
  }
}
