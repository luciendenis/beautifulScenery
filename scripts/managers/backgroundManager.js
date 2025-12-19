class Sky {
  constructor(config, yLimit) {
    this.yLimit = yLimit;
    this.config = config;
  }
  draw(context){
    let fillGradient = context.createLinearGradient(0, 0, 0, this.yLimit);
    let gradientStartColor = HslaColor.parse(this.config.color.start);
    let gradientEndColor = HslaColor.parse(this.config.color.end);
    fillGradient.addColorStop(0, gradientStartColor.getColorString());
    fillGradient.addColorStop(1, gradientEndColor.getColorString());
    context.fillStyle = fillGradient;
    context.fillRect(0, 0, window.innerWidth, this.yLimit);
  }
}

class Plains {
  constructor(topLeftCoords, bottomRightCoords, config) {
    this.topLeftCoords = topLeftCoords;
    this.bottomRightCoords = bottomRightCoords;
    this.config = config;
    this.allPoints = [];
    this.build();
  }
  build(){
    let xRange = this.bottomRightCoords.x - this.topLeftCoords.x;
    let yRange = this.bottomRightCoords.y - this.topLeftCoords.y;
    let currentX = 0;
    let currentY = 0;

    while(currentY < yRange){
      currentX = 0;
      let scale = currentY/yRange;
      let stepX = this.config.subdivision.start.x + (this.config.subdivision.end.x - this.config.subdivision.start.x)*scale;
      let maxRandomX = this.config.random.start.x + (this.config.random.end.x - this.config.random.start.x)*scale;
      let maxRandomY = this.config.random.start.y + (this.config.random.end.y - this.config.random.start.y)*scale;
      while(currentX < xRange){
        let coords = new Coordinates(
          this.topLeftCoords.x + currentX + (Math.random()-.5)*maxRandomX,
          this.topLeftCoords.y + currentY + (Math.random()-.5)*maxRandomY
        );
        this.allPoints.push(new RelativePoint(
          coords,
          new Coordinates(currentX/xRange, 1-(scale))
        ));
        currentX += stepX;
      }
      currentY += this.config.subdivision.start.y + (this.config.subdivision.end.y - this.config.subdivision.start.y)*scale;
    }
  }
  draw(context){
    // Filling background with shadow gradient
    let fillGradient = context.createLinearGradient(this.topLeftCoords.x, this.topLeftCoords.y, this.topLeftCoords.x, this.bottomRightCoords.y);
    let gradientStartColor = HslaColor.parse(this.config.waterColorConfig.color.shadow.start);
    let gradientEndColor = HslaColor.parse(this.config.waterColorConfig.color.shadow.end);
    let gradientRandomColor = HslaColor.parse(this.config.waterColorConfig.color.shadow.random);
    gradientStartColor.randomize(gradientRandomColor);
    gradientEndColor.randomize(gradientRandomColor);
    fillGradient.addColorStop(0, gradientStartColor.getColorString());
    fillGradient.addColorStop(1, gradientEndColor.getColorString());
    context.fillStyle = fillGradient;
    context.fillRect(this.topLeftCoords.x, this.topLeftCoords.y, this.bottomRightCoords.x-this.topLeftCoords.x, this.bottomRightCoords.y-this.topLeftCoords.y);

    // Drawing each point with light color
    let pointStartColor = HslaColor.parse(this.config.waterColorConfig.color.light.start);
    let pointEndColor = HslaColor.parse(this.config.waterColorConfig.color.light.end);
    let pointRandomColor = HslaColor.parse(this.config.waterColorConfig.color.light.random);
    this.allPoints.forEach((point) => {
      let color = HslaColor.getIntermediateColor(pointStartColor, pointEndColor, 1-point.relativeCoords.y);
      color.randomize(pointRandomColor);
      let size = this.config.polygon.size.min + (this.config.polygon.size.max - this.config.polygon.size.min)*(1-point.relativeCoords.y);
      Polygon.generateFromDisc(
        point.coords,
        size,
        this.config.polygon.segments,
        this.config.polygon.relativeRandomness,
        color
      ).drawWatercolored(context, this.config.waterColorConfig);
    });
  }
}

class Background {
  constructor() {
    this.sky = null;
    this.clouds = [];
    this.hills = [];
    this.farawayMoutains = [];
    this.backgroundPlains = null;
    this.foregroundPlains = null;
    this.foregroundTrees = [];
  }
  init(config, spawnConfigs){
    // creating the sky
    this.sky = new Sky(config.sky.drawingConfig, config.sky.yBottomLimit);
    // creating the clouds
    let startCoordsArray = [];
    let xStep = (config.clouds.row.x.end - config.clouds.row.x.start)/config.clouds.count;
    for(let i = 0; i < config.clouds.count; i++){
      startCoordsArray.push(
        new Coordinates(config.clouds.row.x.start+i*xStep+(Math.random()-.5)*config.clouds.row.x.random,
        config.clouds.row.y.min+(Math.random()-.5)*config.clouds.row.y.random)
      );
    }
    while(startCoordsArray.length > 0){
      let selectedIndex = Math.floor(Math.random()*startCoordsArray.length);
      let xSpan = config.clouds.cloud.xSpan.min + (Math.random())*config.clouds.cloud.xSpan.random;
      let yTop = config.clouds.cloud.yTop.min + (Math.random())*config.clouds.cloud.yTop.random;
      let yBottom = config.clouds.cloud.yBottom.min + (Math.random())*config.clouds.cloud.yBottom.random;
      let baseCoords = startCoordsArray[selectedIndex];
      this.clouds.push(new LenseShape(baseCoords.clone(), xSpan, yTop, yBottom, config.clouds.drawingConfig));
      startCoordsArray.splice(selectedIndex, 1);
    }
    // creating the background plains
    this.backgroundPlains = new Plains(
      Coordinates.cast(config.backgroundPlains.topLeftCoords),
      Coordinates.cast(config.backgroundPlains.bottomRightCoords),
      config.backgroundPlains.drawingConfig
    );
    // creating the foreground plains
    this.foregroundPlains = new Plains(
      Coordinates.cast(config.foregroundPlains.topLeftCoords),
      Coordinates.cast(config.foregroundPlains.bottomRightCoords),
      config.foregroundPlains.drawingConfig
    );
    // creating the mountains
    startCoordsArray = [];
    xStep = (config.farawayMoutains.row.x.end - config.farawayMoutains.row.x.start)/config.farawayMoutains.count;
    for(let i = 0; i < config.farawayMoutains.count; i++){
      startCoordsArray.push(
        new Coordinates(config.farawayMoutains.row.x.start+i*xStep+(Math.random()-.5)*config.farawayMoutains.row.x.random,
        config.farawayMoutains.row.y.min+(Math.random()-.5)*config.farawayMoutains.row.y.random)
      );
    }
    while(startCoordsArray.length > 0){
      let selectedIndex = Math.floor(Math.random()*startCoordsArray.length);
      let xSpan = config.farawayMoutains.mountain.xSpan.min + (Math.random())*config.farawayMoutains.mountain.xSpan.random;
      let yTop = config.farawayMoutains.mountain.yTop.min + (Math.random())*config.farawayMoutains.mountain.yTop.random;
      let yBottom = config.farawayMoutains.mountain.yBottom.min + (Math.random())*config.farawayMoutains.mountain.yBottom.random;
      let baseCoords = startCoordsArray[selectedIndex];
      this.farawayMoutains.push(new LenseShape(baseCoords.clone(), xSpan, yTop, yBottom, config.farawayMoutains.drawingConfig));
      startCoordsArray.splice(selectedIndex, 1);
    }
    // creating the hills row
    startCoordsArray = [];
    xStep = (config.hills.row.x.end - config.hills.row.x.start)/config.hills.count;
    for(let i = 0; i < config.hills.count; i++){
      startCoordsArray.push(
        new Coordinates(config.hills.row.x.start+i*xStep+(Math.random()-.5)*config.hills.row.x.random,
        config.hills.row.y.min+(Math.random()-.5)*config.hills.row.y.random)
      );
    }
    while(startCoordsArray.length > 0){
      let selectedIndex = Math.floor(Math.random()*startCoordsArray.length);
      let xSpan = config.hills.hill.xSpan.min + (Math.random())*config.hills.hill.xSpan.random;
      let yTop = config.hills.hill.yTop.min + (Math.random())*config.hills.hill.yTop.random;
      let yBottom = config.hills.hill.yBottom.min + (Math.random())*config.hills.hill.yBottom.random;
      // checking if right side of this hill is drawn over another hill.
      // If it is the case, we need to lower this hill so the furthest right point aligns with the other hill's lowest point
      let baseCoords = startCoordsArray[selectedIndex];
      let coverOffset = new Coordinates(0,0);
      let coveredHills = this.hills.filter(h => Math.abs(baseCoords.x + xSpan/2 -h.centerCoords.x) < h.xSpan/2);
      if(coveredHills.length > 0){
        let closestHill = coveredHills.sort((a,b) => Math.abs(baseCoords.x + xSpan/2 -a.centerCoords.x) - Math.abs(baseCoords.x + xSpan/2 -b.centerCoords.x) )[0];
        coverOffset = new Coordinates(0, closestHill.centerCoords.y-baseCoords.y-closestHill.yBottom);
      }
      this.hills.push(new LenseShape(baseCoords.clone().add(coverOffset), xSpan, yTop, yBottom, config.hills.drawingConfig));
      startCoordsArray.splice(selectedIndex, 1);
    }
    // creating the trees row, dependant on the spawnConfig
    startCoordsArray = new SpawnHelper(spawnConfigs[config.foregroundTrees.spawnConfigIndex], config.foregroundTrees.spawnConfig.xRandom, config.foregroundTrees.spawnConfig.spawnCoordsOffset, config.foregroundTrees.spawnConfig.spawnCoordsRandomness).giveSpawnCoordsArray(config.foregroundTrees.count);
    while(startCoordsArray.length > 0){
      let selectedIndex = Math.floor(Math.random()*startCoordsArray.length);
      let xSpan = config.foregroundTrees.tree.xSpan.min + (Math.random())*config.foregroundTrees.tree.xSpan.random;
      let yTop = config.foregroundTrees.tree.yTop.min + (Math.random())*config.foregroundTrees.tree.yTop.random;
      let yBottom = config.foregroundTrees.tree.yBottom.min + (Math.random())*config.foregroundTrees.tree.yBottom.random;
      let baseCoords = startCoordsArray[selectedIndex];
      this.foregroundTrees.push(new LenseShape(baseCoords.clone(), xSpan, yTop, yBottom, config.foregroundTrees.drawingConfig));
      startCoordsArray.splice(selectedIndex, 1);
    }
  }
  draw(context){
    var t0 = performance.now();

    this.sky.draw(context);
    this.clouds.forEach((cloud) => {
      cloud.draw(context);
    });
    this.backgroundPlains.draw(context);
    this.foregroundPlains.draw(context);
    this.farawayMoutains.forEach((mountain) => {
      mountain.draw(context);
    });
    this.hills.forEach((hill) => {
      hill.draw(context);
    });
    this.foregroundTrees.forEach((tree) => {
      tree.draw(context);
    });

    var t1 = performance.now();
    var t = Math.floor(t1 - t0);
    document.getElementById("backgroundRenderTime").innerText = "Background render time : " + t + " ms";
  }
}
