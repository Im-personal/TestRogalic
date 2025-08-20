
document.addEventListener('keydown', function(e){
	
	switch (e.keyCode){
		
		case 87://W
			game.player.move(0,-1,true,true);
		break;
		
		case 65://A
			game.player.move(-1,0,true,true);
		break;
		
		case 83://S
			game.player.move(0,1,true,true);
		break;
	
		case 68://D
			game.player.move(1,0,true,true);
		break;
		
		case 32://SPACE
			game.playerAttack();
		break;
		
		default:
		console.log(e.keyCode)
		break;
	}
	
	game.update()

});