

var field = document.getElementsByClassName("field")[0];
var mapGrid = new Array(40)
for(let i = 0; i<40;i++)mapGrid[i]=new Array(24)

function createMap(){
	
	for(let i = 0; i<24;i++){
		let row = document.createElement("div");
		row.classList = "gamerow";
		
		for(let j = 0; j<40;j++){
			let tile = document.createElement("div");
			tile.classList = "tile space";
			
			mapGrid[j][i] = tile;
			row.append(tile)
		}
		
		field.append(row);
	}
	
}


function createEnemy(){
	let enemy = document.createElement("div")
	enemy.classList = "entity enemy"
	enemy.style.top = "0px";
	enemy.style.left = "0px";
	field.append(enemy)
}

