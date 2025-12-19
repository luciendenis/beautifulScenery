class Filling {
  constructor(pointsArray, color) {
    this.pointsArray = pointsArray;
    this.color = color;
  }
  draw(context){
    context.fillStyle = this.color;
    context.beginPath();
    this.pointsArray.forEach((point, index) => {
      if(index == 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.closePath();
    context.fill();
  }
}

class GrassRow {
  constructor() {
    this.filling = null;
    this.animatedLeavesArray = [];
    this.staticLeavesArray = [];
  }
  createFilling(config, pointsArray){
    let array = [];
    pointsArray.forEach((point) => {
      array.push(point.add(new Coordinates(0, config.yOffset)));
    });
    array.push(new Coordinates(window.innerWidth, window.innerHeight));
    array.push(new Coordinates(0, window.innerHeight));
    this.filling = new Filling(array, config.color);
  }
  drawStatic(context){
    this.staticLeavesArray.forEach((leaf) => {
      leaf.draw(context);
    });
  }
  drawAnimated(context){
    if(this.filling != null) this.filling.draw(context);
    this.animatedLeavesArray.forEach((leaf) => {
      leaf.update();
      leaf.draw(context);
    });
  }
}
