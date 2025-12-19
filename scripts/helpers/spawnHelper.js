class SpawnHelper {
  constructor(pointsArray, xRandom, spawnCoordsOffset, spawnCoordsRandomness){
    this.pointsArray = pointsArray;
    this.xRandom = xRandom;  // if true points are generated randomly on the x axis
    this.spawnCoordsOffset = new Coordinates(spawnCoordsOffset.x, spawnCoordsOffset.y);
    this.spawnCoordsRandomness = new Coordinates(spawnCoordsRandomness.x, spawnCoordsRandomness.y);
  }
  giveCoordsForX(x){
    let index = 0;
    while(index < this.pointsArray.length - 1 && this.pointsArray[index + 1].x < x){
      index++;
    }
    let relativeDistance = (x - this.pointsArray[index].x)/(this.pointsArray[index + 1].x - this.pointsArray[index].x);
    return this.pointsArray[index].getIntermediateCoords(this.pointsArray[index + 1], relativeDistance);
  }
  giveSpawnCoordsArray(count){
    let spawnCoords = [];
    let minX = this.pointsArray[0].x;
    let range = this.pointsArray[this.pointsArray.length - 1].x - minX;
    for(let i = 0; i < count; i++){
      let x = minX + (this.xRandom ? Math.random()*range : range*i/count);
      spawnCoords.push(
        this.giveCoordsForX(x).add(this.spawnCoordsOffset).add(new Coordinates(
          (Math.random()-.5)*this.spawnCoordsRandomness.x,
          (Math.random()-.5)*this.spawnCoordsRandomness.y,
        ))
      );
    }
    return spawnCoords;
  }
  static getRandomizedPointsArray(pointsArray, xSubdivisions){
    pointsArray = pointsArray.sort((a,b) => a.x - b.x).map(p => Coordinates.cast(p));
    for(let i = 0; i < xSubdivisions.length; i++){
      let subdivisionConfig = xSubdivisions[i];
      let pointsSubdivided = [];
      pointsSubdivided.push(pointsArray[0].clone());
      let currentPointsIndex = 0;
      let currentProgression = subdivisionConfig.xStep;
      let currentRelativeProgression = 0;
      while(currentPointsIndex < pointsArray.length-1){
        let currentLength = pointsArray[currentPointsIndex+1].x - pointsArray[currentPointsIndex].x;
        while(currentProgression < currentLength){
          currentRelativeProgression = currentProgression/currentLength;
          pointsSubdivided.push(pointsArray[currentPointsIndex].getIntermediateCoords(pointsArray[currentPointsIndex+1], currentRelativeProgression).add(new Coordinates(0,(Math.random()-.5)*subdivisionConfig.yRandom)));
          currentProgression += subdivisionConfig.xStep;
        }
        currentProgression -= currentLength;
        currentPointsIndex++;
      }
      pointsSubdivided.push(pointsArray[pointsArray.length-1].clone());
      pointsArray = pointsSubdivided;
    }

    return pointsArray;
  }
}
