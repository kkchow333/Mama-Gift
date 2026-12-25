F="kit cast props scenes food styles honey critter critter2 goods dishes wall chairs views alleys cafe19 lights street blossomview petals palette assets"
(echo '(()=>{'; for f in $F; do cat src/$f.js; echo; done; echo 'var DOMEX;{'; sed 's/^const DOMEX=/DOMEX=/' src/gameart.js; echo '}})();') > art-build.js
