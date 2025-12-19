class Coordinates {
  constructor(x,y) {
    this.x = x;
    this.y = y;
  }
  static cast(obj){
    return new Coordinates(obj.x, obj.y);
  }
  clone(){
    return new Coordinates(this.x, this.y);
  }
  swap(){
    return new Coordinates(this.y, this.x);
  }
  add(coordinates){
    return new Coordinates(this.x + coordinates.x, this.y + coordinates.y);
  }
  substract(coordinates){
    return new Coordinates(this.x - coordinates.x, this.y - coordinates.y);
  }
  multiply(factor){
    return new Coordinates(this.x*factor, this.y*factor);
  }
  divide(factor){
    return factor == 0 ? this.clone() : new Coordinates(this.x/factor, this.y/factor);
  }
  distToCoords(coords){
    return Math.sqrt(Math.pow(coords.x - this.x,2) + Math.pow(coords.y - this.y,2));
  }
  angleToCoords(coords){
    let dx = coords.x-this.x;
    let dy = coords.y-this.y;
    if(dx == 0){
      return dy > 0 ? Math.PI * .5 : Math.PI * 1.5;
    }
    else{
      let angle = Math.atan(Math.abs(dy)/Math.abs(dx));
      if(dx > 0){
        return dy > 0 ? angle : Math.PI*2 - angle;
      }
      else{
        return dy > 0 ? Math.PI - angle : Math.PI + angle;
      }
    }
  }
  polarFromCoords(coords){
    return new PolarCoords(this.distToCoords(coords), this.angleToCoords(coords));
  }
  getIntermediateCoords(endCoords, relativeDistance){
    let dx = endCoords.x - this.x;
    let dy = endCoords.y - this.y;
    return new Coordinates(this.x + dx*relativeDistance, this.y + dy*relativeDistance);
  }
  equals(coords){
    return this.x == coords.x && this.y == coords.y;
  }
  static getQuadraticCoords(startCoords, controlPointCoords, exitCoords, relativeDistance){
    let coeff0 = Math.pow(1-relativeDistance, 2);
    let coeff1 = 2*(1 - relativeDistance)*relativeDistance;
    let coeff2 = Math.pow(relativeDistance, 2);
    return new Coordinates(
      coeff0*startCoords.x + coeff1*controlPointCoords.x + coeff2*exitCoords.x,
      coeff0*startCoords.y + coeff1*controlPointCoords.y + coeff2*exitCoords.y
    );
  }
  static getQuadraticAngle(startCoords, controlPointCoords, exitCoords, relativeDistance){
    let coeff0 = 2*(1 - relativeDistance);
    let coeff1 = 2*relativeDistance;
    let dx = coeff0*(controlPointCoords.x - startCoords.x) + coeff1*(exitCoords.x - controlPointCoords.x);
    let dy = coeff0*(controlPointCoords.y - startCoords.y) + coeff1*(exitCoords.y - controlPointCoords.y);
    return -Math.atan2(dx, dy);
  }
  toString(){
    return "[x:" + this.x + ",y:" +this.y + "]";
  }
}

class PolarCoords{
  constructor(d,a) {
    this.d = d;
    this.a = a;
  }
  cartesianFromCoords(coords){
    coords = coords ?? new Coordinates(0,0);
    let relativeCoords = new Coordinates(this.d*Math.cos(this.a),this.d*Math.sin(this.a));
    return coords.add(relativeCoords);
  }
  clone(){
    return new PolarCoords(this.d, this.a);
  }
  equals(coords){
    return this.d == coords.d && this.a && coords.a;
  }
  toString(){
    return "[d:" + this.d + ",a:" +this.a + "]";
  }
}

class RectShape{
  constructor(topLeftCoords, sizeCoords){
    this.topLeftCoords = topLeftCoords;
    this.sizeCoords = sizeCoords;
  }
}

class QuadShape {
  constructor(topLeftCoords, topRigthCoords, bottomLeftCoords, bottomRigthCoords) {
    this.topLeftCoords = topLeftCoords;
    this.topRigthCoords = topRigthCoords;
    this.bottomLeftCoords = bottomLeftCoords;
    this.bottomRigthCoords = bottomRigthCoords;
  }
}
