class Game{
	
	constructor(){
		this.initField();
		this.initPlayer();
		this.initEnemies();
	}
	
	// Создание игрового поля.
	initField(){
		this.field = new Field(40,25);
		
		// Размер плиток зависит от размера поля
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
	
	// Создание игрока
	initPlayer(){
		this.player = new Entity(this.field, PLAYER)
	}
	
	// Создание противников
	initEnemies(){
		this.enemies = new Array(10);
		for(let i = 0; i<this.enemies.length;i++)
			this.enemies[i] = new Entity(this.field,ENEMY)
	}
	
	// Обновление игроков и противников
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
	
	// Атака игрока
	playerAttack(){
		let damaged = false;
		this.enemies.forEach((enemy)=>{
			//Если игрок находится на соседней клетке
			if(distance(this.player,enemy)<2)
				if(this.player.attackcharge>=this.player.maxcharge){
					enemy.damage(this.player.strength,this.player);
					damaged = true;
				}
			
		})
		
		// Если урон нанесен - перезарядка
		if(damaged){
			this.player.attackcharge = -1;
			this.player.update();
		}
	}
	
}
