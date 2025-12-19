class Polygon {
  constructor(center, points, color) {
    this.center = center;
    this.points = points; // array of Coordinates that make the polygon
    this.points.push(points[0].clone());  // pushing the last as the first
    this.lengths = [];
    for(let i = 0; i < this.points.length - 1; i++){
      this.lengths.push(this.points[i].distToCoords(this.points[i+1]));
    }
    this.color = color; // hsla color
  }
  totalLength(){
    return this.lengths.reduce((accumulator, currentValue) => accumulator + currentValue);
  }
  getScaledPolygon(scale){
    let scaledPoints = [];
    this.points.forEach((point) => {
      scaledPoints.push(this.center.getIntermediateCoords(point, scale))
    });
    return new Polygon(this.center, scaledPoints, this.color);
  }
  getPointsSubdivided(step){
    let pointsSubdivided = [];
    let currentLengthIndex = 0;
    let currentProgression = 0;
    let currentRelativeProgression = 0;
    while(currentLengthIndex < this.lengths.length){
      let currentLength = this.lengths[currentLengthIndex];
      while(currentProgression < currentLength){
        currentRelativeProgression = currentProgression/currentLength;
        pointsSubdivided.push(this.points[currentLengthIndex].getIntermediateCoords(this.points[currentLengthIndex+1], currentRelativeProgression));
        currentProgression += step;
      }
      currentProgression -= this.lengths[currentLengthIndex];
      currentLengthIndex++;
    }
    return pointsSubdivided;
  }
  draw(context){
    context.fillStyle = this.color.getColorString();
    context.beginPath();
    context.moveTo(this.points[0].x,this.points[0].y);
    for(let i = 1; i < this.points.length - 1; i++){
      context.lineTo(this.points[i].x,this.points[i].y);
    }
    context.closePath();
    context.fill();
  }
  drawWatercolored(context, config){
    let scaleStep = (config.scale.end - config.scale.start)/config.layers;
    let alphaStep = (config.alpha.end - config.alpha.start)/config.layers;
    let randomCordsStart = Coordinates.cast(config.randomCoords.start);
    let randomCordsEnd = Coordinates.cast(config.randomCoords.end);
    let randomCoordsStep = randomCordsEnd.substract(randomCordsStart).divide(config.layers);
    for(let i = 0; i < config.layers; i++){
      let stepPolygon = Polygon.getRandomizedPolygon(this.getScaledPolygon(config.scale.start + i*scaleStep), config.subdivisionStep, randomCordsStart.add(randomCoordsStep.multiply(i)));
      stepPolygon.color.opacity = config.alpha.start + alphaStep*i;
      stepPolygon.draw(context);
    }
    for(let i = 0; i < config.endLayers; i++){
      let stepPolygon = Polygon.getRandomizedPolygon(this.getScaledPolygon(config.scale.end), config.subdivisionStep, randomCordsEnd);
      stepPolygon.color.opacity = config.alpha.end;
      stepPolygon.draw(context);
    }
  }
  static generateFromDisc(centerCoords, diameter, pointsCount, relativeRandomness, color){
    let points = [];
    let angleStep = 2*Math.PI/pointsCount;
    for(let i = 0; i < pointsCount; i++){
      points.push(new PolarCoords((diameter/2)*(1+((Math.random()-.5)*relativeRandomness)), i*angleStep).cartesianFromCoords(centerCoords));
    }
    return new Polygon(centerCoords, points, color);
  }
  static randomizePoints(points, randomCoords){
    let randomizedPoints = [];
    points.forEach((point) => {
      randomizedPoints.push(point.add(new Coordinates((Math.random()-.5)*randomCoords.x, (Math.random()-.5)*randomCoords.y)));
    });
    return randomizedPoints;
  }
  static getRandomizedPolygon(polygon, step, randomCoordsRange){
    return new Polygon(polygon.center, Polygon.randomizePoints(polygon.getPointsSubdivided(step), randomCoordsRange), polygon.color);
  }
}
