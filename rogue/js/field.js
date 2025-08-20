

class Field{
	
	
	
	constructor(width,height){
		// Создание игрового поля
		this.initField(width,height);
		this.createMap();
		
		// Создание пустот
		for(let i = 0; i<10;i++)
			this.createSpace(3,8);
		
		// Создание линий
		for(let i = 0; i<5;i++)
			this.createLine()
		
		// Создание хилок
		for(let i = 0; i<10;i++)
			this.create(HEAL);
		
		// Создание усилителей
		for(let i = 0; i<2;i++)
			this.create(KNIFE);
		
		// Обновление DOM
		this.updateMapGrid();
		
		
	}
	
	
	// Создание предмета в случайном месте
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
	
	// Создание пустот
	createSpace(mins,maxs){
		let spaceWidth = Math.round(mins+(maxs-mins)*Math.random());
		let spaceHeight = Math.round(mins+(maxs-mins)*Math.random());
		
		let x = Math.round((this.width-spaceWidth)*Math.random())
		let y = Math.round((this.height-spaceHeight)*Math.random())
		
		for(let i = x; i<x+spaceWidth;i++)
			for(let j = y; j<y+spaceHeight;j++)
				this.setTile(i,j,0);
	}
	
	// Создание линии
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
	
	// Добавление элементов в DOM поля
	append(element){
		this.field.append(element)
	}
	
	
	initField(width,height){
		this.field = document.getElementsByClassName("field")[0];
		
		// Создание массива для карты DOM элементов
		this.mapGrid = twodArray(width,height)
		
		// Создание массива для карты состояний.. карты 
		this.grid = twodArray(width,height)
		
		// Определение размеров плиток
		this.tilewidth = 1024/width;
		this.tileheight = 640/height;
		
		// Так как плитки квадратные и должны помещаться в поле - выбирается наименьшая
		
		this.tileheight = Math.min(this.tilewidth,this.tileheight)
		this.tilewidth = Math.min(this.tilewidth,this.tileheight)
		
		this.width = width;
		this.height = height;
		
	}
	
	// Определение состояний карты
	createMap(){
		for(let i = 0; i<this.height;i++){
		let row = document.createElement("div");
		row.classList = "gamerow";
		
		// Создание карту стен
		for(let j = 0; j<this.width;j++){
			let tile = document.createElement("div");
			tile.classList = "tile sizedTile wall";
			
			this.mapGrid[j][i] = tile;
			this.grid[j][i] = WALL;
			row.append(tile)
		}
		
		this.field.append(row);
		}
	}
	
	// Обновление всей карты
	updateMapGrid(){
		for(let x = 0; x<this.width;x++)
			for(let y = 0; y<this.height;y++){
				this.updateTile(x,y)
			}
			
	}
	
	// Получение состояния одной плитки
	getTile(x,y){
		if(x>=0&&y>=0&&x<this.width&&y<this.height)
			return this.grid[x][y];
		else return WALL;
	}
	
	
	// Изменение состояния одной плитки
	setTile(x,y,type){
		if(x>=0&&y>=0&&x<this.width&&y<this.height)
		this.grid[x][y] = type;
	}
	
	// Обновление DOM плитки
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
	
	// Очистка DOM плитки от состояний
	clearTile(tile){
		tile.classList.remove('wall')
		tile.classList.remove('space')
		tile.classList.remove('heal')
		tile.classList.remove('knife')
	}
	
	
}