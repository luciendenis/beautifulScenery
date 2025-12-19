class RelativePoint {
  constructor(coords, relativeCoords) {
    this.coords = coords;
    this.relativeCoords = relativeCoords;
  }
}

class ShadowPath {
  constructor(config) {
    this.points = []; // array of Coordinates (relative, x and y are both in [0...1])
    this.createPoints(config);
    this.finalRandom = config.finalRandom;
  }
  createPoints(config){
    let orderedPoints = config.path.sort((a,b) => a.y - b.y).filter(op => op.y >= 0 && op.y <= 1);
    if(orderedPoints[0].y > 0) orderedPoints.unshift({ y:0, x:orderedPoints[0].x});
    if(orderedPoints[orderedPoints.length-1].y < 1) orderedPoints.push({ y:1, x:orderedPoints[orderedPoints.length-1].x});
    let currentY = config.yStep;
    let currentPointIndex = 0;
    let currentCoords;
    let nextCoords;
    this.points.push(Coordinates.cast(orderedPoints[0]));
    while(currentY < 1){
      while(currentY > orderedPoints[currentPointIndex+1].y){ currentPointIndex++; }
      currentCoords = Coordinates.cast(orderedPoints[currentPointIndex]);
      nextCoords = Coordinates.cast(orderedPoints[currentPointIndex+1]);
      let coords = currentCoords.getIntermediateCoords(nextCoords, (currentY-currentCoords.y)/(nextCoords.y-currentCoords.y));
      coords.x += (Math.random()-.5)*config.xRandom;
      this.points.push(coords);
      currentY += config.yStep;
    }
    this.points.push(Coordinates.cast(orderedPoints[orderedPoints.length-1]));
  }
  distToShadowLimit(relativeCoords){
    let pointIndexForY = 0;
    while(pointIndexForY < this.points.length - 1 && this.points[pointIndexForY+1].y < relativeCoords.y) { pointIndexForY++; }
    let nextPointIndex = Math.min(pointIndexForY+1, this.points.length-1);
    let xLimit = this.points[pointIndexForY].getIntermediateCoords(this.points[nextPointIndex], (relativeCoords.y-this.points[pointIndexForY].y)/(this.points[nextPointIndex].y-this.points[pointIndexForY].y)).x;
    xLimit += (Math.random()-.5)*this.finalRandom;
    let relativeDist = relativeCoords.x - xLimit;
    return relativeDist > 0 ? relativeDist / (1 - xLimit) : relativeDist / xLimit;
  }
}

class LenseShape {
  constructor(centerCoords, xSpan, yTop, yBottom, config) {
    this.centerCoords = centerCoords;
    this.xSpan = xSpan;
    this.yTop = yTop;
    this.yBottom = yBottom;
    this.config = config;
    this.allPoints = [];
    this.contourPoints = [];
    this.shadowPath = null;
    this.build();
  }
  build(){
    let topPoints = [];
    let bottomPoints = [];
    // Creating the first simple subdivisions for top and bottom limits
    topPoints.push(new Coordinates(this.centerCoords.x - this.xSpan/2, this.centerCoords.y));
    bottomPoints.push(new Coordinates(this.centerCoords.x - this.xSpan/2, this.centerCoords.y));
    let currentX = this.config.xSubdivisions[0].xStep;
    while(currentX < this.xSpan){
      let scale = 1-Math.pow(Math.abs(currentX-(this.xSpan/2))/(this.xSpan/2), this.config.scalePower);
      topPoints.push(
        new Coordinates(
          this.centerCoords.x - this.xSpan/2 + currentX,
          this.centerCoords.y - scale*this.yTop + (Math.random()-.5)*this.config.xSubdivisions[0].yRandomTop
        )
      );
      bottomPoints.push(
        new Coordinates(
          this.centerCoords.x - this.xSpan/2 + currentX,
          this.centerCoords.y - scale*this.yBottom + (Math.random()-.5)*this.config.xSubdivisions[0].yRandomBottom
        )
      );
      currentX += this.config.xSubdivisions[0].xStep;
    }
    topPoints.push(new Coordinates(this.centerCoords.x + this.xSpan/2, this.centerCoords.y));
    bottomPoints.push(new Coordinates(this.centerCoords.x + this.xSpan/2, this.centerCoords.y));

    // Subdividing more
    for(let i = 1; i < this.config.xSubdivisions.length; i++){
      let subdivisionConfig = this.config.xSubdivisions[i];
      let topPointsSubdivided = [];
      topPointsSubdivided.push(topPoints[0].clone());
      let bottomPointsSubdivided = [];
      bottomPointsSubdivided.push(bottomPoints[0].clone());
      let currentPointsIndex = 0;
      let currentProgression = subdivisionConfig.xStep;
      let currentRelativeProgression = 0;
      while(currentPointsIndex < topPoints.length-1){
        let currentLength = topPoints[currentPointsIndex+1].x - topPoints[currentPointsIndex].x;
        while(currentProgression < currentLength){
          currentRelativeProgression = currentProgression/currentLength;
          topPointsSubdivided.push(topPoints[currentPointsIndex].getIntermediateCoords(topPoints[currentPointsIndex+1], currentRelativeProgression).add(new Coordinates(0,(Math.random()-.5)*subdivisionConfig.yRandomTop)));
          bottomPointsSubdivided.push(bottomPoints[currentPointsIndex].getIntermediateCoords(bottomPoints[currentPointsIndex+1], currentRelativeProgression).add(new Coordinates(0,(Math.random()-.5)*subdivisionConfig.yRandomBottom)));
          currentProgression += subdivisionConfig.xStep;
        }
        currentProgression -= currentLength;
        currentPointsIndex++;
      }
      topPointsSubdivided.push(topPoints[topPoints.length-1].clone());
      bottomPointsSubdivided.push(bottomPoints[bottomPoints.length-1].clone());
      topPoints = topPointsSubdivided;
      bottomPoints = bottomPointsSubdivided;
    }
    // saving the contour points
    topPoints.forEach((point) => { this.contourPoints.push(point.clone()); });
    for(let i = bottomPoints.length -2; i > 0; i--) { this.contourPoints.push(bottomPoints[i].clone()); }

    // And now for the final part, creating all points between top and bottom
    let subdivisionConfig = this.config.ySubdivision;
    let highestY = topPoints.reduce((prev, current) => (prev.y > current.y) ? current : prev).y;
    let lowestY = bottomPoints.reduce((prev, current) => (prev.y > current.y) ? prev : current).y;
    let ySpan = lowestY - highestY;
    let lowestX = this.centerCoords.x - this.xSpan/2;
    this.allPoints.push(new RelativePoint(topPoints[0], new Coordinates(0,(lowestY-topPoints[0].y)/ySpan)));
    for(let i = 1 ; i < topPoints.length-1; i++){
      this.allPoints.push(new RelativePoint(bottomPoints[i], new Coordinates((bottomPoints[i].x-lowestX)/this.xSpan,(lowestY-bottomPoints[i].y)/ySpan)));
      let currentY = -subdivisionConfig.yStep;
      let currentYSpan = topPoints[i].y - bottomPoints[i].y;
      while(currentY > currentYSpan){
        let newPointCoords = bottomPoints[i].add(new Coordinates((Math.random()-.5)*subdivisionConfig.random.x,(Math.random()-.5)*subdivisionConfig.random.y + currentY));
        this.allPoints.push(new RelativePoint(newPointCoords, new Coordinates((newPointCoords.x-lowestX)/this.xSpan,(lowestY-newPointCoords.y)/ySpan)));
        currentY -= subdivisionConfig.yStep;
      }
      this.allPoints.push(new RelativePoint(topPoints[i], new Coordinates((topPoints[i].x-lowestX)/this.xSpan,(lowestY-topPoints[i].y)/ySpan)));
    }
    this.allPoints.push(new RelativePoint(topPoints[topPoints.length-1], new Coordinates(1,(lowestY-topPoints[topPoints.length-1].y)/ySpan)));
    // Building the shadowpath
    this.shadowPath = new ShadowPath(this.config.waterColorConfig.color.shadowLimit);
  }
  draw(context){
    // filling the shape with shadow color if needed
    if(this.config.waterColorConfig.backgroundFill != null){
      context.fillStyle = this.config.waterColorConfig.backgroundFill == "shadow" ?
        this.config.waterColorConfig.color.shadow.start :
        this.config.waterColorConfig.color.light.start;
      context.beginPath();
      this.contourPoints.forEach((point, i) => {
        if(i==0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.fill();
    }
    // contouring with shadow color if needed
    if(this.config.waterColorConfig.contourFill != null){
      let contourColor = this.config.waterColorConfig.contourFill == "shadow" ?
        HslaColor.parse(this.config.waterColorConfig.color.shadow.start) :
        HslaColor.parse(this.config.waterColorConfig.color.light.start);
      let contourColorRandom = this.config.waterColorConfig.contourFill == "shadow" ?
        HslaColor.parse(this.config.waterColorConfig.color.shadow.random) :
        HslaColor.parse(this.config.waterColorConfig.color.light.random);
      this.contourPoints.forEach((point) => {
        let color = contourColor.clone();
        color.randomize(contourColorRandom);
        let diameter = this.config.waterColorConfig.polygon.contour.diameter.min + Math.random()*this.config.waterColorConfig.polygon.contour.diameter.random;
        let polygon = Polygon.generateFromDisc(
          point,
          diameter,
          this.config.waterColorConfig.polygon.contour.pointsCount,
          this.config.waterColorConfig.polygon.contour.relativeRandomness,
          color
        );
        polygon.drawWatercolored(context, this.config.waterColorConfig);
      });
    }
    // filling the shape with polygons
    let shadowColorStart = HslaColor.parse(this.config.waterColorConfig.color.shadow.start);
    let shadowColorEnd = HslaColor.parse(this.config.waterColorConfig.color.shadow.end);
    let lightColorStart = HslaColor.parse(this.config.waterColorConfig.color.light.start);
    let lightColorEnd = HslaColor.parse(this.config.waterColorConfig.color.light.end);
    let shadowColorRandom = HslaColor.parse(this.config.waterColorConfig.color.shadow.random);
    let lightColorRandom = HslaColor.parse(this.config.waterColorConfig.color.light.random);
    this.allPoints.forEach((point) => {
      let distToShadowLimit = this.shadowPath.distToShadowLimit(point.relativeCoords);
      let color = distToShadowLimit < 0 ?
        HslaColor.getIntermediateColor(shadowColorStart, shadowColorEnd, 1+distToShadowLimit) :
        HslaColor.getIntermediateColor(lightColorStart, lightColorEnd, distToShadowLimit) ;
      color.randomize(distToShadowLimit < 0 ? shadowColorRandom : lightColorRandom);
      let diameter = this.config.waterColorConfig.polygon.filling.diameter.min + Math.random()*this.config.waterColorConfig.polygon.filling.diameter.random;
      let polygon = Polygon.generateFromDisc(
        point.coords,
        diameter,
        this.config.waterColorConfig.polygon.filling.pointsCount,
        this.config.waterColorConfig.polygon.filling.relativeRandomness,
        color
      );
      polygon.drawWatercolored(context, this.config.waterColorConfig);
    });
  }
}
