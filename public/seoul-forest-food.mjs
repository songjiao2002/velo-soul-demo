// Coordinates are the published directions markers, rounded to six decimals.
// Visit Seoul embeds these as f_open_route_map(lat, lon, name). For Meal°,
// VisitKorea's Korean listing ae2cdde3-0fac-4e00-ac42-f6b68ccd292c supplies
// the mapY/mapX for the same address, 96 Wangsimni-ro, as the English listing.
function venue(id,kind,ko,en,zh,lat,lon,source){
  return {id,kind,name:ko,names:{ko,en,zh},lat,lon,hours:'',source};
}

export const FOREST_FOOD=[
  venue('visitseoul/anhrla','cafe','OMOT 오므오트','OMOT','OMOT',37.547229,127.039948,
    'https://english.visitseoul.net/restaurants/OMOT-/ENPanhrla'),
  venue('visitseoul/9v6vt5','cafe','목로정원','Mokro Garden','木栈庭园',37.546345,127.044017,
    'https://english.visitseoul.net/restaurants/mokrojungwon/ENP9v6vt5'),
  venue('visitseoul/041661','cafe','라프레플루트','Rafre Fruit','Rafre Fruit',37.547252,127.039443,
    'https://english.visitseoul.net/restaurants/RafreFruit-EN/ENP041661'),
  venue('visitseoul/s6kjzd','cafe','에빠','etba seoul','etba seoul',37.547734,127.043683,
    'https://english.visitseoul.net/restaurants/etba-seoul/ENPs6kjzd'),
  venue('visitkorea/177426','bakery','밀도 성수점','Meal° (Seongsu)','Meal度圣水店',37.546239,127.044882,
    'https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?vcontsId=177426'),
  venue('visitseoul/acklur','bakery','밀스','MILS','MILS',37.538969,127.050937,
    'https://korean.visitseoul.net/restaurants/mils/KOPacklur'),
  venue('visitseoul/xtexu0','bakery','자연도소금빵in성수','Jayondo Salt Bread in Seongsu','自然岛海盐面包in圣水',37.542305,127.055466,
    'https://korean.visitseoul.net/restaurants/saltbread-in-seaside/KOPxtexu0'),
  venue('visitseoul/038870','restaurant','차만다 서울숲점','Charmandre Seoul Forest','Charmandre Seoul Forest',37.546625,127.041406,
    'https://english.visitseoul.net/area/CharmandreSeoulForest/ENP038870'),
  venue('visitseoul/nrdr6z','restaurant','제스티살룬 성수','Zesty Saloon Seongsu','ZESTYSALOON 圣水',37.547569,127.042450,
    'https://english.visitseoul.net/other/ZestySaloonSeongsu/ENPnrdr6z'),
  venue('visitseoul/e8hu0j','restaurant','소바마에','Sobamae','Sobamae',37.546808,127.047007,
    'https://korean.visitseoul.net/restaurants/Sobamae/KOPe8hu0j'),
  venue('visitseoul/04d1r9','restaurant','유어네이키드치즈','Your Naked Cheese','Your Naked Cheese',37.546683,127.045310,
    'https://korean.visitseoul.net/restaurants/yournakedcheese/KOP04d1r9'),
  venue('visitseoul/telk0a','restaurant','휘뚜루','Whitturu','Whitturu',37.542600,127.048746,
    'https://korean.visitseoul.net/restaurants/2024-whitturu/KOPtelk0a')
];
