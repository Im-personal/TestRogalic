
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
		
		// Если противник - выбор случайного имени
		if(type==ENEMY){
			let username = getRandomUsername()
			this.domun = document.createElement("div")
			this.domun.innerHTML = username;
			this.domun.classList = "username"
			this.domentitiy.append(this.domun)
			
		}
		
		
		field.append(this.domentitiy)
		this.roadmap = twodArray(this.field.width,this.field.height)
		
	}
	
	// Получение урона и определение направления откидывания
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
	
	// Передвижение по карте
	move(x,y, update = false,checkforwall=false){
		// Если живой
		if(this.hp>0){
			this.x+=x;
			this.y+=y;
			
			// Если X Y не в пределах карты - откат обратно
			if(!this.isBound(this.x,this.y)){
				this.x-=x;
				this.y-=y;	
			}
			
			//Если X Y в стене - откат, посчитать ломание стены
			if(checkforwall)
			if(this.field.getTile(this.x,this.y)==WALL)
			{
				
				if(this.breakwall)this.breakstage++;
				// Если проход в стену трижды подряд - стена разрушается.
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
	
	// Поиск entity и перемещение (Для противников)
	searchAndMove(entity){
		if(this.hp>0){
			
			// Если персонаж на соседней клетке и атака перезаряжена - наносится урон
			if(distance(this,entity)<2&&this.attackcharge>=this.maxcharge){
				this.attackcharge = -1;
				entity.damage(this.strength,this)
				entity.update();
			}else{
				// Иначе - производится поиск наиболее выгодной клетки и перемещение
			let res = this.find(entity.x,entity.y)
			this.move(res[0],res[1],false,true)
			}
			
			this.update()	
		}
		
		
	}
	
	
	
	find(goalx,goaly){
		
		
		let currentX = this.x;
		let currentY = this.y;
		
		//Понижение хвоста
		for(let i = 0; i<this.roadmap.length;i++)
			for(let j = 0; j<this.roadmap[i].length;j++)
			if(this.roadmap[i][j]>0)this.roadmap[i][j]--;
		
		// За противником остается "хвост", на который он предпочтет не ступать, пока значение больше нуля
		this.roadmap[currentX][currentY]=5;
		
		// Проверка четырех направлений
		let v1 = this.getScore(goalx,goaly,currentX+1,currentY,this.roadmap)
		let v2 = this.getScore(goalx,goaly,currentX-1,currentY,this.roadmap);
		let v3 = this.getScore(goalx,goaly,currentX,currentY+1,this.roadmap);
		let v4 = this.getScore(goalx,goaly,currentX,currentY-1,this.roadmap);
		
		// Получение наименее затратного действия
		let v = Math.min(v1,v2,v3,v4);
		
		
		if(v1==v)return [1,0];
		if(v2==v)return [-1,0];
		if(v3==v)return [0,1];
		return [0,-1];
	}
	
	// Проверка координаты на нахождние в поле
	isBound(x,y){
		return (x>=0&&y>=0&&x<this.field.width&&y<this.field.height);
	}
	
	// Оценка позиции на выгодность
	getScore(goalx,goaly,x,y,roadmap){
		// Если вне карты - самый большой счет
		if(!this.isBound(x,y))return 999999999;
		
		// Определение растояния между координатой и игроком
		let res = Math.abs(goalx-x)+Math.abs(goaly-y)
		switch(this.field.getTile(x,y)){
			case SPACE:
				res+=2;
			break;
			// Если стена - проход непрепдочтителен, но возможен
			case WALL:
				res+=6;
			break;
			// Если лежит меч или хилка - проход наиболее предпочтителен
			case KNIFE:
			case HEAL:
			res+=1;
			break;
		}
		// Непредпочтительное наступление на "хвост"
		res+=roadmap[x][y]*10000;
		return res;
	}
	
	update(timers = true){
		// Обновлении позиции в DOM
		this.domentitiy.style.top = (this.y*this.field.tilewidth)+"px";
		this.domentitiy.style.left = (this.x*this.field.tileheight)+"px";
		
		// Проверка плитки на наступление
		let type = this.field.getTile(this.x,this.y)
		if(type==HEAL || type==KNIFE){
			// Если наступление на хилку - повышение здоровья
			this.hp+=type==HEAL?20:0;
			
			// Если наступление на меч - повышение здоровья И времени перезарядки
			this.strength+=type==KNIFE?10:0;
			this.maxcharge+=type==KNIFE?1:0;
			
			// Создание нового предмета в случайном месте
			this.field.create(this.field.getTile(this.x,this.y))
			
			// Очищение настоящей плитки
			this.field.setTile(this.x,this.y,0);
			this.field.updateTile(this.x,this.y)
		}
		
		// Обновление таймеров
		if(timers)
			if(this.attackcharge<this.maxcharge)this.attackcharge++;
		
		// Обновление шкал жизни и атаки
		this.domhp.style.width = this.hp+"%";
		this.domattack.style.width = (this.attackcharge/this.maxcharge*100)+"%";
		
	}
}