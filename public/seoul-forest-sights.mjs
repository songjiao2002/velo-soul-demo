// Coordinates and Korean names are the markers published in Seongdong-gu's
// travel map. Numeric IDs identify its rows. These mark facilities, not bike
// entrances. The city park guide identifies the footbridge as an observation
// point: https://parks.seoul.go.kr/maps/dreamforest/dreamforest_map_ENG_20230525.pdf
const districtMap='https://map.sd.go.kr/trip_new/tMap.jsp';
function districtPlace(row,ko,en,zh,kind,lat,lon){
  return {id:'seongdong/'+row,name:ko,names:{ko,en,zh},kind,lat,lon,hours:'',
    source:districtMap+'#:~:text='+encodeURIComponent(ko)};
}

export const FOREST_SIGHTS=[
  districtPlace(314,'군마상','Horse Statues','群马雕塑','artwork',37.54407120,127.04214478),
  districtPlace(316,'야외무대','Outdoor Theater','露天剧场','attraction',37.54372787,127.04101563),
  districtPlace(318,'숲속놀이터','Forest Playground','森林游乐场','attraction',37.54341888,127.03932953),
  districtPlace(320,'은행나무숲','Ginkgo Grove','银杏林','park',37.54543686,127.03709412),
  districtPlace(322,'도시락정원','Picnic Garden','野餐花园','garden',37.54531860,127.04071045),
  districtPlace(323,'가족마당','Family Yard','家庭草坪','park',37.54518509,127.03927612),
  districtPlace(324,'어린이정원','Children’s Garden','儿童花园','garden',37.54579544,127.03846741),
  districtPlace(325,'보행가교','Forest Footbridge','森林步行桥','viewpoint',37.54238892,127.03239441),
  districtPlace(326,'꽃사슴방사장','Deer Corral','梅花鹿园','attraction',37.54295731,127.03435516),
  districtPlace(327,'바람의언덕','Hill of Wind','风之丘','viewpoint',37.54375458,127.03524780),
  districtPlace(328,'곤충식물원','Insect Garden','昆虫植物园','attraction',37.54145432,127.03921509),
  districtPlace(330,'갤러리정원','Gallery Garden','画廊花园','garden',37.54163361,127.04012299),
  districtPlace(331,'시민참여정원','Citizen Garden','市民花园','garden',37.54099655,127.04354858),
  districtPlace(295,'수도박물관','Waterworks Museum','自来水博物馆','museum',37.53848267,127.04281616),
  // The lakeside facility has its own mapped POI, distinct from the lake.
  {id:'node/9899369567',name:'서울숲 수변휴게실 커뮤니티센터',
    names:{ko:'서울숲 수변휴게실 커뮤니티센터',en:'Seoul Forest Waterside Community Center',zh:'首尔林水畔休息中心'},
    kind:'rest_area',lat:37.5447009,lon:127.0379376,hours:'',
    source:'https://www.openstreetmap.org/node/9899369567'}
];
