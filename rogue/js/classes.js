
function twodArray(x,y){
	let res = new Array(x);
	for(let i = 0; i<x;i++){res[i]=new Array(y); res[i].fill(0)}
	return res;
}
function distance(a,b){
	return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
}
class Game{
	
	constructor(){
		
	}
	
	
	init(){
		
		this.initField();
		this.initPlayer();
		this.initEnemies();
		
	}
	
	initField(){
		this.field = new Field(40,25);
		
		let styles = `
			.sizedTile{
				width: `+this.field.tilewidth+`px; 
				height: `+this.field.tileheight+`px;
			}
		`
			
		var styleSheet = document.createElement("style")
		styleSheet.textContent = styles
		document.head.appendChild(styleSheet)
	}
	
	initPlayer(){
		this.player = new Entity(this.field, PLAYER)
	}
	
	initEnemies(){
		this.enemies = new Array(10);
		for(let i = 0; i<this.enemies.length;i++)
			this.enemies[i] = new Entity(this.field,ENEMY)
	}
	
	update(){
		this.enemies.forEach((enemy)=>{
			if(enemy.hp<=0){
				enemy.domentitiy.hidden=true;
			}
			enemy.searchAndMove(this.player);
		})
		if(this.player.hp<=0)
			this.player.domentitiy.hidden = true;
	}
	
	playerAttack(){
		let damaged = false;
		this.enemies.forEach((enemy)=>{
			if(distance(this.player,enemy)<2)
				if(this.player.attackcharge>=this.player.maxcharge){
					enemy.damage(this.player.strength,this.player);
					damaged = true;
				}
			
		})
		
		if(damaged){
			this.player.attackcharge = -1;
			this.player.update();
		}
	}
	
}

class Entity{
	constructor(field,type,breakwall=true){
		this.breakwall = breakwall;
		this.breakstage = 0;
		this.attackcharge = 3;
		this.maxcharge = 3;
		this.field = field;
		this.x = 0;
		
		this.strength = 10;
		this.hp = 100;
		this.y = 0;
		do{
			this.x = Math.floor(Math.random()*field.width)
			this.y = Math.floor(Math.random()*field.height)
		}while(field.getTile(this.x,this.y)!=SPACE)
			
		
		this.domentitiy = document.createElement("div")
		this.domentitiy.classList = "entity "+(type==ENEMY?"enemy":"player")
		this.domentitiy.style.top = (this.y*field.tilewidth)+"px";
		this.domentitiy.style.left = (this.x*field.tileheight)+"px";
		
		this.domattack = document.createElement("div")
		this.domattack.classList = "attack"
		
		this.domhp = document.createElement("div")
		this.domhp.classList = "hp"
		this.domentitiy.append(this.domhp)
		this.domentitiy.append(this.domattack)
		
		field.append(this.domentitiy)
		this.roadmap = twodArray(this.field.width,this.field.height)
		
	}
	
	damage(dmg,from){
		this.hp-=dmg;
		this.roadmap = twodArray(this.field.width,this.field.height)
		let throwx = 0;
		let throwy = 0;
		if(from.x==this.x && from.y == this.y){
			throwx = Math.random()>0.5?1:0;
			throwy = Math.random()>0.5?1:0;
		}
		
		
		
		if(from.x>this.x)throwx=-1;
		if(from.x<this.x)throwx=1;
		if(from.y>this.y)throwy=-1;
		if(from.y<this.y)throwy=1;
		this.move(throwx,throwy,false,true)
		this.move(throwx,throwy,false,true)
		this.update(false)
		
	}
	
	move(x,y, update = false,checkforwall=false){
		if(this.hp>0){
			this.x+=x;
			this.y+=y;
			
			if(checkforwall)
			if(!this.isBound(this.x,this.y)||this.field.getTile(this.x,this.y)==WALL)
			{
				
				if(this.breakwall)this.breakstage++;
				if(this.breakstage>=3){
					this.breakstage=0;
					this.field.setTile(this.x,this.y,SPACE)
					this.field.updateTile(this.x,this.y)
				}
				
				this.x-=x;
				this.y-=y;		
				
			}else this.breakstage=0;
			
			if(update)this.update()
		}
		
	}
	
	searchAndMove(entity){
		if(this.hp>0){
			
			if(distance(this,entity)<2&&this.attackcharge>=this.maxcharge){
				this.attackcharge = -1;
				entity.damage(this.strength,this)
				entity.update();
			}else{
			let res = this.find(entity.x,entity.y)
			this.move(res[0],res[1],false,true)
			}
			
			this.update()	
		}
		
		
	}
	
	
	
	find(goalx,goaly){
		
		
		let currentX = this.x;
		let currentY = this.y;
		
		for(let i = 0; i<this.roadmap.length;i++)
			for(let j = 0; j<this.roadmap[i].length;j++)
			if(this.roadmap[i][j]>0)this.roadmap[i][j]--;
		
		this.roadmap[currentX][currentY]=5;
		
		let v1 = this.getScore(goalx,goaly,currentX+1,currentY,this.roadmap)
		let v2 = this.getScore(goalx,goaly,currentX-1,currentY,this.roadmap);
		let v3 = this.getScore(goalx,goaly,currentX,currentY+1,this.roadmap);
		let v4 = this.getScore(goalx,goaly,currentX,currentY-1,this.roadmap);
		
		let v = Math.min(v1,v2,v3,v4);
		
		
		if(v1==v)return [1,0];
		if(v2==v)return [-1,0];
		if(v3==v)return [0,1];
		return [0,-1];
	}
	
	isBound(x,y){
		return (x>=0&&y>=0&&x<this.field.width&&y<this.field.height);
	}
	
	getScore(goalx,goaly,x,y,roadmap){
		if(!this.isBound(x,y))return 999999999;
		let res = Math.abs(goalx-x)+Math.abs(goaly-y)
		switch(this.field.getTile(x,y)){
			case SPACE:
				res+=2;
			break;
			case WALL:
				res+=6;
			break;
			case KNIFE:
			case HEAL:
			res+=1;
			break;
		}
		
		res+=roadmap[x][y]*10000;
		return res;
	}
	
	update(timers = true){
		this.domentitiy.style.top = (this.y*this.field.tilewidth)+"px";
		this.domentitiy.style.left = (this.x*this.field.tileheight)+"px";
		
		
		let type = this.field.getTile(this.x,this.y)
		if(type==HEAL || type==KNIFE){
			this.hp+=type==HEAL?20:0;
			this.strength+=type==KNIFE?10:0;
			this.maxcharge+=type==KNIFE?1:0;
			this.field.create(this.field.getTile(this.x,this.y))
			this.field.setTile(this.x,this.y,0);
			this.field.updateTile(this.x,this.y)
		}
		
		if(timers)
			if(this.attackcharge<this.maxcharge)this.attackcharge++;
		
		this.domhp.style.width = this.hp+"%";
		this.domattack.style.width = (this.attackcharge/this.maxcharge*100)+"%";
		
		//if(this==game.player)console.log("damn")
		
	}
}

class Field{
	
	
	
	constructor(width,height){
		
		this.initField(width,height);
		this.createMap();
		for(let i = 0; i<10;i++)
			this.createSpace(3,8);
		
		for(let i = 0; i<5;i++)
			this.createLine()
		
		for(let i = 0; i<10;i++)
			this.create(HEAL);
		for(let i = 0; i<2;i++)
			this.create(KNIFE);
		
		
		this.updateMapGrid();
		
		
	}
	
	
	create(type){
		let x = 0;
		let y = 0;
		do{
			x = Math.floor(Math.random()*this.width)
			y = Math.floor(Math.random()*this.height)
		}while(this.getTile(x,y)!=SPACE)
		
		this.setTile(x,y,type)
		this.updateTile(x,y);
		
	}
	
	createSpace(mins,maxs){
		let spaceWidth = Math.round(mins+(maxs-mins)*Math.random());
		let spaceHeight = Math.round(mins+(maxs-mins)*Math.random());
		
		let x = Math.round((this.width-spaceWidth)*Math.random())
		let y = Math.round((this.height-spaceHeight)*Math.random())
		
		for(let i = x; i<x+spaceWidth;i++)
			for(let j = y; j<y+spaceHeight;j++)
				this.setTile(i,j,0);
	}
	
	createLine(){
		let isVertical = Math.random()<0.5;
		
		let pos = Math.round((isVertical?this.width:this.height)*Math.random());
		
		for(let i = 0; i<(isVertical?this.height:this.width);i++){
			if(isVertical)
				this.setTile(pos,i,0);
			else
				this.setTile(i,pos,0);
		}
	}
	
	append(element){
		this.field.append(element)
	}
	
	initField(width,height){
		this.field = document.getElementsByClassName("field")[0];
		this.mapGrid = twodArray(width,height)
		this.grid = twodArray(width,height)
		
	
		this.tilewidth = 1024/width;
		this.tileheight = 640/height;
		if(this.tilewidth<this.tileheight)
			this.tileheight=this.tilewidth
		else
			this.tilewidth=this.tileheight
		
		this.width = width;
		this.height = height;
		
	}
	
	createMap(){
		for(let i = 0; i<this.height;i++){
		let row = document.createElement("div");
		row.classList = "gamerow";
		
		for(let j = 0; j<this.width;j++){
			let tile = document.createElement("div");
			tile.classList = "tile sizedTile wall";
			
			this.mapGrid[j][i] = tile;
			this.grid[j][i] = 1;
			row.append(tile)
		}
		
		this.field.append(row);
		}
	}
	
	updateMapGrid(){
		for(let x = 0; x<this.width;x++)
			for(let y = 0; y<this.height;y++){
				this.updateTile(x,y)
			}
			
	}
	
	getTile(x,y){
		if(x>=0&&y>=0&&x<this.width&&y<this.height)
			return this.grid[x][y];
		else return WALL;
	}
	
	setTile(x,y,type){
		if(x>=0&&y>=0&&x<this.width&&y<this.height)
		this.grid[x][y] = type;
	}
	
	updateTile(x,y){
		let tile = this.mapGrid[x][y];
		this.clearTile(tile)
		switch(this.grid[x][y]){
			case SPACE:
				tile.classList.add('space')
			break;
			case WALL:
				tile.classList.add('wall')
			break;
			case HEAL:
				tile.classList.add('heal')
			break;
			case KNIFE:
				tile.classList.add('knife')
			break;
		}
	}
	
	clearTile(tile){
		tile.classList.remove('wall')
		tile.classList.remove('space')
		tile.classList.remove('heal')
		tile.classList.remove('knife')
	}
	
	
}

SPACE = 0;
WALL = 1;
HEAL = 2;
KNIFE = 3;

ENEMY = 1;
PLAYER = 0;

