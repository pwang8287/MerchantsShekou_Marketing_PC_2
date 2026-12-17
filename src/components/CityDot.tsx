const tones=['city-tone-0','city-tone-1','city-tone-2','city-tone-3','city-tone-4','city-tone-5','city-tone-6','city-tone-7','city-tone-8','city-tone-9','city-tone-10','city-tone-11','city-tone-12','city-tone-13','city-tone-14','city-tone-15'];
export function CityDot({city,cities}:{city:string;cities:string[]}){
 return <span className={`matrix-city-dot ${tones[Math.max(0,cities.indexOf(city))%tones.length]}`} aria-hidden="true"/>;
}
