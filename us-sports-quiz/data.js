/* 미국 프로 스포츠 팀 데이터 — 2026-27 시즌 기준 (2026-12-02 확인)
   NBA 30팀 · WNBA 15팀(2026년 포틀랜드 파이어·토론토 템포 합류) · NHL 32팀(유타 매머드)
   필드: lg 리그 / abbr 약어 / en·ko 팀명 / city·cityEn 연고 도시 / st·stEn·stAb 주(도)
         conf 컨퍼런스(E 동부, W 서부) / div 디비전 / c1·c2 배지 색 / note 참고 / ca 캐나다 */
window.US_SPORTS = {
  updated: '2026-12-02',
  teams: [
    /* ================= NBA — 동부 컨퍼런스 ================= */
    {lg:'NBA',abbr:'BOS',en:'Boston Celtics',ko:'보스턴 셀틱스',city:'보스턴',cityEn:'Boston',st:'매사추세츠주',stEn:'Massachusetts',stAb:'MA',conf:'E',div:'ATL',c1:'#007A33',c2:'#BA9653'},
    {lg:'NBA',abbr:'BKN',en:'Brooklyn Nets',ko:'브루클린 네츠',city:'브루클린',cityEn:'Brooklyn',st:'뉴욕주',stEn:'New York',stAb:'NY',conf:'E',div:'ATL',c1:'#1A1A1A',c2:'#FFFFFF'},
    {lg:'NBA',abbr:'NYK',en:'New York Knicks',ko:'뉴욕 닉스',city:'뉴욕',cityEn:'New York',st:'뉴욕주',stEn:'New York',stAb:'NY',conf:'E',div:'ATL',c1:'#006BB6',c2:'#F58426'},
    {lg:'NBA',abbr:'PHI',en:'Philadelphia 76ers',ko:'필라델피아 세븐티식서스',city:'필라델피아',cityEn:'Philadelphia',st:'펜실베이니아주',stEn:'Pennsylvania',stAb:'PA',conf:'E',div:'ATL',c1:'#006BB6',c2:'#ED174C'},
    {lg:'NBA',abbr:'TOR',en:'Toronto Raptors',ko:'토론토 랩터스',city:'토론토',cityEn:'Toronto',st:'온타리오주',stEn:'Ontario',stAb:'ON',conf:'E',div:'ATL',c1:'#CE1141',c2:'#000000',ca:true},

    {lg:'NBA',abbr:'CHI',en:'Chicago Bulls',ko:'시카고 불스',city:'시카고',cityEn:'Chicago',st:'일리노이주',stEn:'Illinois',stAb:'IL',conf:'E',div:'CEN',c1:'#CE1141',c2:'#000000'},
    {lg:'NBA',abbr:'CLE',en:'Cleveland Cavaliers',ko:'클리블랜드 캐벌리어스',city:'클리블랜드',cityEn:'Cleveland',st:'오하이오주',stEn:'Ohio',stAb:'OH',conf:'E',div:'CEN',c1:'#860038',c2:'#FDBB30'},
    {lg:'NBA',abbr:'DET',en:'Detroit Pistons',ko:'디트로이트 피스턴스',city:'디트로이트',cityEn:'Detroit',st:'미시간주',stEn:'Michigan',stAb:'MI',conf:'E',div:'CEN',c1:'#C8102E',c2:'#1D42BA'},
    {lg:'NBA',abbr:'IND',en:'Indiana Pacers',ko:'인디애나 페이서스',city:'인디애나폴리스',cityEn:'Indianapolis',st:'인디애나주',stEn:'Indiana',stAb:'IN',conf:'E',div:'CEN',c1:'#002D62',c2:'#FDBB30'},
    {lg:'NBA',abbr:'MIL',en:'Milwaukee Bucks',ko:'밀워키 벅스',city:'밀워키',cityEn:'Milwaukee',st:'위스콘신주',stEn:'Wisconsin',stAb:'WI',conf:'E',div:'CEN',c1:'#00471B',c2:'#EEE1C6'},

    {lg:'NBA',abbr:'ATL',en:'Atlanta Hawks',ko:'애틀랜타 호크스',city:'애틀랜타',cityEn:'Atlanta',st:'조지아주',stEn:'Georgia',stAb:'GA',conf:'E',div:'SE',c1:'#E03A3E',c2:'#26282A'},
    {lg:'NBA',abbr:'CHA',en:'Charlotte Hornets',ko:'샬럿 호닛츠',city:'샬럿',cityEn:'Charlotte',st:'노스캐롤라이나주',stEn:'North Carolina',stAb:'NC',conf:'E',div:'SE',c1:'#1D1160',c2:'#00788C'},
    {lg:'NBA',abbr:'MIA',en:'Miami Heat',ko:'마이애미 히트',city:'마이애미',cityEn:'Miami',st:'플로리다주',stEn:'Florida',stAb:'FL',conf:'E',div:'SE',c1:'#98002E',c2:'#F9A01B'},
    {lg:'NBA',abbr:'ORL',en:'Orlando Magic',ko:'올랜도 매직',city:'올랜도',cityEn:'Orlando',st:'플로리다주',stEn:'Florida',stAb:'FL',conf:'E',div:'SE',c1:'#0077C0',c2:'#C4CED4'},
    {lg:'NBA',abbr:'WAS',en:'Washington Wizards',ko:'워싱턴 위저즈',city:'워싱턴 D.C.',cityEn:'Washington, D.C.',st:'컬럼비아특별구',stEn:'District of Columbia',stAb:'DC',conf:'E',div:'SE',c1:'#002B5C',c2:'#E31837'},

    /* ================= NBA — 서부 컨퍼런스 ================= */
    {lg:'NBA',abbr:'DEN',en:'Denver Nuggets',ko:'덴버 너기츠',city:'덴버',cityEn:'Denver',st:'콜로라도주',stEn:'Colorado',stAb:'CO',conf:'W',div:'NW',c1:'#0E2240',c2:'#FEC524'},
    {lg:'NBA',abbr:'MIN',en:'Minnesota Timberwolves',ko:'미네소타 팀버울브스',city:'미니애폴리스',cityEn:'Minneapolis',st:'미네소타주',stEn:'Minnesota',stAb:'MN',conf:'W',div:'NW',c1:'#0C2340',c2:'#236192'},
    {lg:'NBA',abbr:'OKC',en:'Oklahoma City Thunder',ko:'오클라호마시티 썬더',city:'오클라호마시티',cityEn:'Oklahoma City',st:'오클라호마주',stEn:'Oklahoma',stAb:'OK',conf:'W',div:'NW',c1:'#007AC1',c2:'#EF3B24'},
    {lg:'NBA',abbr:'POR',en:'Portland Trail Blazers',ko:'포틀랜드 트레일블레이저스',city:'포틀랜드',cityEn:'Portland',st:'오리건주',stEn:'Oregon',stAb:'OR',conf:'W',div:'NW',c1:'#E03A3E',c2:'#000000'},
    {lg:'NBA',abbr:'UTA',en:'Utah Jazz',ko:'유타 재즈',city:'솔트레이크시티',cityEn:'Salt Lake City',st:'유타주',stEn:'Utah',stAb:'UT',conf:'W',div:'NW',c1:'#002B5C',c2:'#F9A01B'},

    {lg:'NBA',abbr:'GSW',en:'Golden State Warriors',ko:'골든스테이트 워리어스',city:'샌프란시스코',cityEn:'San Francisco',st:'캘리포니아주',stEn:'California',stAb:'CA',conf:'W',div:'PAC',c1:'#1D428A',c2:'#FFC72C'},
    {lg:'NBA',abbr:'LAC',en:'LA Clippers',ko:'로스앤젤레스 클리퍼스',city:'잉글우드',cityEn:'Inglewood',st:'캘리포니아주',stEn:'California',stAb:'CA',conf:'W',div:'PAC',c1:'#C8102E',c2:'#1D428A',note:'2024-25시즌부터 인튜이트 돔(잉글우드) 사용'},
    {lg:'NBA',abbr:'LAL',en:'Los Angeles Lakers',ko:'로스앤젤레스 레이커스',city:'로스앤젤레스',cityEn:'Los Angeles',st:'캘리포니아주',stEn:'California',stAb:'CA',conf:'W',div:'PAC',c1:'#552583',c2:'#FDB927'},
    {lg:'NBA',abbr:'PHX',en:'Phoenix Suns',ko:'피닉스 선스',city:'피닉스',cityEn:'Phoenix',st:'애리조나주',stEn:'Arizona',stAb:'AZ',conf:'W',div:'PAC',c1:'#1D1160',c2:'#E56020'},
    {lg:'NBA',abbr:'SAC',en:'Sacramento Kings',ko:'새크라멘토 킹스',city:'새크라멘토',cityEn:'Sacramento',st:'캘리포니아주',stEn:'California',stAb:'CA',conf:'W',div:'PAC',c1:'#5A2D81',c2:'#63727A'},

    {lg:'NBA',abbr:'DAL',en:'Dallas Mavericks',ko:'댈러스 매버릭스',city:'댈러스',cityEn:'Dallas',st:'텍사스주',stEn:'Texas',stAb:'TX',conf:'W',div:'SW',c1:'#00538C',c2:'#B8C4CA'},
    {lg:'NBA',abbr:'HOU',en:'Houston Rockets',ko:'휴스턴 로키츠',city:'휴스턴',cityEn:'Houston',st:'텍사스주',stEn:'Texas',stAb:'TX',conf:'W',div:'SW',c1:'#CE1141',c2:'#000000'},
    {lg:'NBA',abbr:'MEM',en:'Memphis Grizzlies',ko:'멤피스 그리즐리스',city:'멤피스',cityEn:'Memphis',st:'테네시주',stEn:'Tennessee',stAb:'TN',conf:'W',div:'SW',c1:'#5D76A9',c2:'#12173F'},
    {lg:'NBA',abbr:'NOP',en:'New Orleans Pelicans',ko:'뉴올리언스 펠리컨스',city:'뉴올리언스',cityEn:'New Orleans',st:'루이지애나주',stEn:'Louisiana',stAb:'LA',conf:'W',div:'SW',c1:'#0C2340',c2:'#C8102E'},
    {lg:'NBA',abbr:'SAS',en:'San Antonio Spurs',ko:'샌안토니오 스퍼스',city:'샌안토니오',cityEn:'San Antonio',st:'텍사스주',stEn:'Texas',stAb:'TX',conf:'W',div:'SW',c1:'#C4CED4',c2:'#000000'},

    /* ================= WNBA — 동부 컨퍼런스 ================= */
    {lg:'WNBA',abbr:'ATL',en:'Atlanta Dream',ko:'애틀랜타 드림',city:'애틀랜타',cityEn:'Atlanta',st:'조지아주',stEn:'Georgia',stAb:'GA',conf:'E',div:'-',c1:'#E31837',c2:'#418FDE'},
    {lg:'WNBA',abbr:'CHI',en:'Chicago Sky',ko:'시카고 스카이',city:'시카고',cityEn:'Chicago',st:'일리노이주',stEn:'Illinois',stAb:'IL',conf:'E',div:'-',c1:'#418FDE',c2:'#FFCD00'},
    {lg:'WNBA',abbr:'CON',en:'Connecticut Sun',ko:'코네티컷 선',city:'언커스빌',cityEn:'Uncasville',st:'코네티컷주',stEn:'Connecticut',stAb:'CT',conf:'E',div:'-',c1:'#DC4405',c2:'#0C2340',note:'모히건 선 아레나(언커스빌) · 2027년 휴스턴으로 이전 예정'},
    {lg:'WNBA',abbr:'IND',en:'Indiana Fever',ko:'인디애나 피버',city:'인디애나폴리스',cityEn:'Indianapolis',st:'인디애나주',stEn:'Indiana',stAb:'IN',conf:'E',div:'-',c1:'#E03A3E',c2:'#FFBB00'},
    {lg:'WNBA',abbr:'NYL',en:'New York Liberty',ko:'뉴욕 리버티',city:'뉴욕',cityEn:'New York',st:'뉴욕주',stEn:'New York',stAb:'NY',conf:'E',div:'-',c1:'#6ECEB2',c2:'#000000',note:'홈구장은 브루클린 바클레이스 센터'},
    {lg:'WNBA',abbr:'WAS',en:'Washington Mystics',ko:'워싱턴 미스틱스',city:'워싱턴 D.C.',cityEn:'Washington, D.C.',st:'컬럼비아특별구',stEn:'District of Columbia',stAb:'DC',conf:'E',div:'-',c1:'#002B5C',c2:'#E31837'},
    {lg:'WNBA',abbr:'TOR',en:'Toronto Tempo',ko:'토론토 템포',city:'토론토',cityEn:'Toronto',st:'온타리오주',stEn:'Ontario',stAb:'ON',conf:'E',div:'-',c1:'#6C2C91',c2:'#F2B233',ca:true,note:'2026시즌 창단 · 캐나다 첫 WNBA 팀'},

    /* ================= WNBA — 서부 컨퍼런스 ================= */
    {lg:'WNBA',abbr:'DAL',en:'Dallas Wings',ko:'댈러스 윙스',city:'알링턴',cityEn:'Arlington',st:'텍사스주',stEn:'Texas',stAb:'TX',conf:'W',div:'-',c1:'#002B5C',c2:'#C4D600',note:'댈러스 권역(알링턴) · 2027년부터 댈러스 AAC'},
    {lg:'WNBA',abbr:'GSV',en:'Golden State Valkyries',ko:'골든스테이트 발키리스',city:'샌프란시스코',cityEn:'San Francisco',st:'캘리포니아주',stEn:'California',stAb:'CA',conf:'W',div:'-',c1:'#5D2A8B',c2:'#FFD200',note:'2025시즌 창단(리그 13번째 팀)'},
    {lg:'WNBA',abbr:'LVA',en:'Las Vegas Aces',ko:'라스베이거스 에이시스',city:'라스베이거스',cityEn:'Las Vegas',st:'네바다주',stEn:'Nevada',stAb:'NV',conf:'W',div:'-',c1:'#000000',c2:'#BA0C2F'},
    {lg:'WNBA',abbr:'LAS',en:'Los Angeles Sparks',ko:'로스앤젤레스 스파크스',city:'로스앤젤레스',cityEn:'Los Angeles',st:'캘리포니아주',stEn:'California',stAb:'CA',conf:'W',div:'-',c1:'#552583',c2:'#FDB927'},
    {lg:'WNBA',abbr:'MIN',en:'Minnesota Lynx',ko:'미네소타 링크스',city:'미니애폴리스',cityEn:'Minneapolis',st:'미네소타주',stEn:'Minnesota',stAb:'MN',conf:'W',div:'-',c1:'#0C2340',c2:'#78BE20'},
    {lg:'WNBA',abbr:'PHX',en:'Phoenix Mercury',ko:'피닉스 머큐리',city:'피닉스',cityEn:'Phoenix',st:'애리조나주',stEn:'Arizona',stAb:'AZ',conf:'W',div:'-',c1:'#3C2861',c2:'#E56020'},
    {lg:'WNBA',abbr:'SEA',en:'Seattle Storm',ko:'시애틀 스톰',city:'시애틀',cityEn:'Seattle',st:'워싱턴주',stEn:'Washington',stAb:'WA',conf:'W',div:'-',c1:'#2C5234',c2:'#FFC72C'},
    {lg:'WNBA',abbr:'PDX',en:'Portland Fire',ko:'포틀랜드 파이어',city:'포틀랜드',cityEn:'Portland',st:'오리건주',stEn:'Oregon',stAb:'OR',conf:'W',div:'-',c1:'#C8102E',c2:'#F2B233',note:'2026시즌 창단(리그 15번째 팀)'},

    /* ================= NHL — 동부 컨퍼런스 · 애틀랜틱 ================= */
    {lg:'NHL',abbr:'BOS',en:'Boston Bruins',ko:'보스턴 브루인스',city:'보스턴',cityEn:'Boston',st:'매사추세츠주',stEn:'Massachusetts',stAb:'MA',conf:'E',div:'ATL',c1:'#FFB81C',c2:'#000000'},
    {lg:'NHL',abbr:'BUF',en:'Buffalo Sabres',ko:'버펄로 세이버스',city:'버펄로',cityEn:'Buffalo',st:'뉴욕주',stEn:'New York',stAb:'NY',conf:'E',div:'ATL',c1:'#003087',c2:'#FFB81C'},
    {lg:'NHL',abbr:'DET',en:'Detroit Red Wings',ko:'디트로이트 레드윙스',city:'디트로이트',cityEn:'Detroit',st:'미시간주',stEn:'Michigan',stAb:'MI',conf:'E',div:'ATL',c1:'#CE1126',c2:'#FFFFFF'},
    {lg:'NHL',abbr:'FLA',en:'Florida Panthers',ko:'플로리다 팬서스',city:'선라이즈',cityEn:'Sunrise',st:'플로리다주',stEn:'Florida',stAb:'FL',conf:'E',div:'ATL',c1:'#C8102E',c2:'#041E42',note:'마이애미 북쪽 선라이즈 소재'},
    {lg:'NHL',abbr:'MTL',en:'Montreal Canadiens',ko:'몬트리올 캐나디언스',city:'몬트리올',cityEn:'Montreal',st:'퀘벡주',stEn:'Quebec',stAb:'QC',conf:'E',div:'ATL',c1:'#AF1E2D',c2:'#192168',ca:true},
    {lg:'NHL',abbr:'OTT',en:'Ottawa Senators',ko:'오타와 세너터스',city:'오타와',cityEn:'Ottawa',st:'온타리오주',stEn:'Ontario',stAb:'ON',conf:'E',div:'ATL',c1:'#C52032',c2:'#000000',ca:true},
    {lg:'NHL',abbr:'TBL',en:'Tampa Bay Lightning',ko:'탬파베이 라이트닝',city:'탬파',cityEn:'Tampa',st:'플로리다주',stEn:'Florida',stAb:'FL',conf:'E',div:'ATL',c1:'#002868',c2:'#FFFFFF'},
    {lg:'NHL',abbr:'TOR',en:'Toronto Maple Leafs',ko:'토론토 메이플리프스',city:'토론토',cityEn:'Toronto',st:'온타리오주',stEn:'Ontario',stAb:'ON',conf:'E',div:'ATL',c1:'#00205B',c2:'#FFFFFF',ca:true},

    /* ================= NHL — 동부 컨퍼런스 · 메트로폴리탄 ================= */
    {lg:'NHL',abbr:'CAR',en:'Carolina Hurricanes',ko:'캐롤라이나 허리케인스',city:'롤리',cityEn:'Raleigh',st:'노스캐롤라이나주',stEn:'North Carolina',stAb:'NC',conf:'E',div:'MET',c1:'#CC0000',c2:'#000000'},
    {lg:'NHL',abbr:'CBJ',en:'Columbus Blue Jackets',ko:'콜럼버스 블루재키츠',city:'콜럼버스',cityEn:'Columbus',st:'오하이오주',stEn:'Ohio',stAb:'OH',conf:'E',div:'MET',c1:'#002654',c2:'#CE1126'},
    {lg:'NHL',abbr:'NJD',en:'New Jersey Devils',ko:'뉴저지 데블스',city:'뉴어크',cityEn:'Newark',st:'뉴저지주',stEn:'New Jersey',stAb:'NJ',conf:'E',div:'MET',c1:'#CE1126',c2:'#000000'},
    {lg:'NHL',abbr:'NYI',en:'New York Islanders',ko:'뉴욕 아일랜더스',city:'엘몬트',cityEn:'Elmont',st:'뉴욕주',stEn:'New York',stAb:'NY',conf:'E',div:'MET',c1:'#00539B',c2:'#F47D30',note:'홈구장 UBS 아레나(엘몬트)'},
    {lg:'NHL',abbr:'NYR',en:'New York Rangers',ko:'뉴욕 레인저스',city:'뉴욕',cityEn:'New York',st:'뉴욕주',stEn:'New York',stAb:'NY',conf:'E',div:'MET',c1:'#0038A8',c2:'#CE1126'},
    {lg:'NHL',abbr:'PHI',en:'Philadelphia Flyers',ko:'필라델피아 플라이어스',city:'필라델피아',cityEn:'Philadelphia',st:'펜실베이니아주',stEn:'Pennsylvania',stAb:'PA',conf:'E',div:'MET',c1:'#F74902',c2:'#000000'},
    {lg:'NHL',abbr:'PIT',en:'Pittsburgh Penguins',ko:'피츠버그 펭귄스',city:'피츠버그',cityEn:'Pittsburgh',st:'펜실베이니아주',stEn:'Pennsylvania',stAb:'PA',conf:'E',div:'MET',c1:'#FCB514',c2:'#000000'},
    {lg:'NHL',abbr:'WSH',en:'Washington Capitals',ko:'워싱턴 캐피털스',city:'워싱턴 D.C.',cityEn:'Washington, D.C.',st:'컬럼비아특별구',stEn:'District of Columbia',stAb:'DC',conf:'E',div:'MET',c1:'#041E42',c2:'#C8102E'},

    /* ================= NHL — 서부 컨퍼런스 · 센트럴 ================= */
    {lg:'NHL',abbr:'CHI',en:'Chicago Blackhawks',ko:'시카고 블랙호크스',city:'시카고',cityEn:'Chicago',st:'일리노이주',stEn:'Illinois',stAb:'IL',conf:'W',div:'CEN',c1:'#CF0A2C',c2:'#000000'},
    {lg:'NHL',abbr:'COL',en:'Colorado Avalanche',ko:'콜로라도 애벌랜치',city:'덴버',cityEn:'Denver',st:'콜로라도주',stEn:'Colorado',stAb:'CO',conf:'W',div:'CEN',c1:'#6F263D',c2:'#236192'},
    {lg:'NHL',abbr:'DAL',en:'Dallas Stars',ko:'댈러스 스타스',city:'댈러스',cityEn:'Dallas',st:'텍사스주',stEn:'Texas',stAb:'TX',conf:'W',div:'CEN',c1:'#006847',c2:'#8F8F8C'},
    {lg:'NHL',abbr:'MIN',en:'Minnesota Wild',ko:'미네소타 와일드',city:'세인트폴',cityEn:'Saint Paul',st:'미네소타주',stEn:'Minnesota',stAb:'MN',conf:'W',div:'CEN',c1:'#154734',c2:'#A6192E',note:'미니애폴리스-세인트폴(트윈시티)'},
    {lg:'NHL',abbr:'NSH',en:'Nashville Predators',ko:'내슈빌 프레데터스',city:'내슈빌',cityEn:'Nashville',st:'테네시주',stEn:'Tennessee',stAb:'TN',conf:'W',div:'CEN',c1:'#FFB81C',c2:'#041E42'},
    {lg:'NHL',abbr:'STL',en:'St. Louis Blues',ko:'세인트루이스 블루스',city:'세인트루이스',cityEn:'St. Louis',st:'미주리주',stEn:'Missouri',stAb:'MO',conf:'W',div:'CEN',c1:'#002F87',c2:'#FCB514'},
    {lg:'NHL',abbr:'UTA',en:'Utah Mammoth',ko:'유타 매머드',city:'솔트레이크시티',cityEn:'Salt Lake City',st:'유타주',stEn:'Utah',stAb:'UT',conf:'W',div:'CEN',c1:'#0B1F2A',c2:'#71C5E8',note:'2025-26시즌부터 유타 매머드(이전 유타 하키 클럽)'},
    {lg:'NHL',abbr:'WPG',en:'Winnipeg Jets',ko:'위니펙 제츠',city:'위니펙',cityEn:'Winnipeg',st:'매니토바주',stEn:'Manitoba',stAb:'MB',conf:'W',div:'CEN',c1:'#041E42',c2:'#AC162C',ca:true},

    /* ================= NHL — 서부 컨퍼런스 · 퍼시픽 ================= */
    {lg:'NHL',abbr:'ANA',en:'Anaheim Ducks',ko:'애너하임 덕스',city:'애너하임',cityEn:'Anaheim',st:'캘리포니아주',stEn:'California',stAb:'CA',conf:'W',div:'PAC',c1:'#F47A38',c2:'#B9975B'},
    {lg:'NHL',abbr:'CGY',en:'Calgary Flames',ko:'캘거리 플레임스',city:'캘거리',cityEn:'Calgary',st:'앨버타주',stEn:'Alberta',stAb:'AB',conf:'W',div:'PAC',c1:'#D2001C',c2:'#FAAF19',ca:true},
    {lg:'NHL',abbr:'EDM',en:'Edmonton Oilers',ko:'에드먼턴 오일러스',city:'에드먼턴',cityEn:'Edmonton',st:'앨버타주',stEn:'Alberta',stAb:'AB',conf:'W',div:'PAC',c1:'#FF4C00',c2:'#041E42',ca:true},
    {lg:'NHL',abbr:'LAK',en:'Los Angeles Kings',ko:'로스앤젤레스 킹스',city:'로스앤젤레스',cityEn:'Los Angeles',st:'캘리포니아주',stEn:'California',stAb:'CA',conf:'W',div:'PAC',c1:'#111111',c2:'#A2AAAD'},
    {lg:'NHL',abbr:'SJS',en:'San Jose Sharks',ko:'산호세 샤크스',city:'산호세',cityEn:'San Jose',st:'캘리포니아주',stEn:'California',stAb:'CA',conf:'W',div:'PAC',c1:'#006D75',c2:'#EA7200'},
    {lg:'NHL',abbr:'SEA',en:'Seattle Kraken',ko:'시애틀 크라켄',city:'시애틀',cityEn:'Seattle',st:'워싱턴주',stEn:'Washington',stAb:'WA',conf:'W',div:'PAC',c1:'#001628',c2:'#68A2B9'},
    {lg:'NHL',abbr:'VAN',en:'Vancouver Canucks',ko:'밴쿠버 커넉스',city:'밴쿠버',cityEn:'Vancouver',st:'브리티시컬럼비아주',stEn:'British Columbia',stAb:'BC',conf:'W',div:'PAC',c1:'#00205B',c2:'#00843D',ca:true},
    {lg:'NHL',abbr:'VGK',en:'Vegas Golden Knights',ko:'베이거스 골든나이츠',city:'라스베이거스',cityEn:'Las Vegas',st:'네바다주',stEn:'Nevada',stAb:'NV',conf:'W',div:'PAC',c1:'#B4975A',c2:'#333F42',note:'패러다이스(라스베이거스) T-모바일 아레나'}
  ]
};
