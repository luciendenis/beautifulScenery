class WindBurst {
  constructor(xPosition, xSpeed, xSpan) {
    this.xPosition = xPosition;
    this.xSpeed = xSpeed;
    this.xSpan = xSpan;
  }
  update(){
    this.xPosition += this.xSpeed;
  }
  getWindAtX(x){
    let distToCenter = Math.abs(this.xPosition - x);
    return distToCenter < this.xSpan / 2 ? this.xSpeed * Math.pow((1 - (2 * distToCenter / this.xSpan)),2) : 0;
  }
  draw(context){
    // only for development purposes
    const gradient = context.createLinearGradient(this.xPosition - this.xSpan / 2, 0, this.xPosition + this.xSpan / 2, 0);
    gradient.addColorStop(0, "hsla(0, 100%, 50%, 0)");
    gradient.addColorStop(0.5, "hsla(0, 100%, 50%, 0.3)");
    gradient.addColorStop(1, "hsla(0, 100%, 50%, 0)");
    context.fillStyle = gradient;
    context.fillRect(this.xPosition - this.xSpan/2, 0, this.xSpan, 100);
  }
}
