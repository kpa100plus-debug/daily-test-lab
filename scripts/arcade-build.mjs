import {readFile,readdir,mkdir,writeFile}from 'node:fs/promises';
import path from 'node:path';
export const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#039;");
const esc=escapeHtml;
export const premiumGames=[
 ['game-062','달빛 구슬','Moonbounce','공 튕기기','Ball bounce','잔잔한 물결 위에서 구슬을 받아 별빛 결정을 모으세요.','Rebound the orb and gather crystals above the moonlit water.','#81e6cc','bounce'],
 ['game-006','노을길 달리기','Sunset Dash','장애물 달리기','Obstacle run','작은 여우와 숲길을 달리며 통나무를 뛰어넘으세요.','Leap over logs with a little fox on a sunset forest trail.','#ffcb85','runner'],
 ['game-063','크리스탈 벽돌깨기','Crystal Breaker','벽돌깨기','Brick breaker','구슬을 받아 빛나는 크리스탈 벽돌을 깨는 정통 아케이드.','Rebound the ball and shatter crystal bricks in a classic arcade.','#c0a1fa','brick'],
 ['game-014','정원 블록 퍼즐','Garden Blocks','블록 퍼즐','Block puzzle','8×8 정원에서 조각을 놓아 가로와 세로를 완성하세요.','Place pieces on the 8×8 garden and clear full lines.','#a2e0a0','blocks'],
 ['game-021','달빛 기억상자','Moonlit Memory','기억력 카드','Memory cards','숨겨진 별자리 일러스트 카드를 뒤집어 짝을 맞추세요.','Turn over illustrated celestial cards and find all pairs.','#dfb9ee','memory'],
 ['game-061','별빛 발사대','Starlight Launcher','물리·조준','Physics aim','각도와 힘을 바꾸며 움직이는 빛의 탄도를 조종하세요.','Adjust angle and power and watch the real projectile arc.','#ffd28d','aim'],
 ['game-012','배관 연금술','Copperflow','배관 퍼즐','Pipe puzzle','청록빛 물길이 이어지도록 배관을 돌려보세요.','Rotate pipes until water reaches the outlet.','#92e5dc','pipes'],
 ['game-031','비밀정원 탐정','Secret Garden Detective','숨은 그림 찾기','Hidden objects','온실 안에 숨어 있는 물건을 차례로 찾아보세요.','Find the requested objects in the greenhouse.','#ced7a3','hidden'],
 ['game-041','낱말 공방','Word Workshop','낱말 퍼즐','Word puzzle','단서에 맞는 낱말을 글자 조각으로 조립하세요.','Build the word from the clue using letter tiles.','#f3cda0','words'],
 ['game-071','섬의 연결망','Island Link','네트워크 전략','Network strategy','예산을 아끼며 모든 섬을 다리로 연결하세요.','Connect every island within a limited budget.','#ffd290','islands'],
 ['game-081','미로 탐험대','Lantern Maze','미로 탐험','Maze adventure','미로의 열쇠를 찾고 출구까지 모험하세요.','Explore the maze, find the key, and reach the exit.','#eccb87','maze'],
 ['game-092','진동 없는 박자','Silent Beat','시각 리듬','Visual rhythm','빛의 박자를 보고 정확한 순간에 입력하세요.','Watch the visual beat and tap precisely on time.','#f2b0cb','rhythm'],
 ['game-003','혜성 피하기','Comet Escape','우주 액션','Space survival','움직이는 혜성 사이로 우주선을 조종하세요.','Steer your ship through moving comets.','#9edfdc','comets'],
 ['game-015','숫자 융합실','Number Fusion','숫자 퍼즐','Number merge','방향을 움직여 같은 숫자를 큰 숫자로 합치세요.','Slide and merge equal numbers into larger tiles.','#d5dda9','fusion'],
 ['game-034','그림자 주인','Shadow Match','실루엣 추리','Silhouette matching','그림자와 일치하는 물건을 찾아보세요.','Find the object matching each silhouette.','#e7caa1','shadow'],
 ['game-052','수수께끼 저울','Balance Riddle','저울 퍼즐','Weight logic','추를 선택해 기울어진 저울을 맞추세요.','Select weights to balance the moving scale.','#ecd2a1','scale'],
 ['game-055','약속 자리표','Seating Logic','조건 추리','Seating logic','친구들의 약속에 맞춰 자리를 배치하세요.','Arrange the friends using their seating clues.','#bde0c8','seats'],
 ['game-070','미니 파도판','Wave Rider','균형 액션','Balance action','움직이는 파도 위에서 균형을 지켜보세요.','Keep your balance on the moving waves.','#f6c88b','surf'],
 ['game-075','기차 관제소','Train Switch','실시간 관제','Rail dispatch','달리는 기차를 올바른 색의 역으로 보내세요.','Direct each moving train to its matching station.','#f0d29b','trains'],
 ['game-093','픽셀 거울','Pixel Mirror','대칭 패턴','Mirror drawing','왼쪽 픽셀을 거울처럼 오른쪽에 그리세요.','Recreate the mirror image of the left pixel grid.','#e9d29b','mirror'],
 ["game-008", "과일 바구니", "Orchard Catch", "과일 받기", "Fruit catch", "신선한 과일을 받아 바구니를 채워보세요.", "Catch ripe falling fruit and avoid spoiled apples.", "#e3d18b", "catch"],
 ["game-013", "빛의 스위치", "Lantern Switch", "등불 추리", "Light logic", "이웃 등불을 함께 바꾸며 모든 불을 끄세요.", "Toggle neighboring lights until every lantern is off.", "#f0d183", "lights"],
 ["game-024", "별자리 지도", "Constellation Trail", "순서 기억", "Sequence memory", "잠시 빛나는 별의 순서를 기억하세요.", "Remember the sequence of glowing stars.", "#d6dbff", "stars"],
 ["game-039", "구슬 추적자", "Treasure Tracker", "움직이는 관찰", "Moving observation", "움직이는 잔 속 보석의 위치를 따라가세요.", "Track the jewel hidden under a moving cup.", "#f0cd9e", "track"],
 ["game-048", "띄어쓰기 공원", "Word Garden", "문장 퍼즐", "Word boundary puzzle", "붙어 있는 문장을 자연스럽게 나눠보세요.", "Restore spaces to each sentence.", "#e8d3a2", "spacing"],
 ["game-053", "숫자 격자실", "Crystal Sudoku", "수도쿠", "Sudoku", "모든 행·열과 2×2 상자에 숫자를 채우세요.", "Complete rows, columns and 2×2 boxes.", "#c4dbf0", "sudoku"],
 ["game-065", "미니 컬링", "Mini Curling", "빙판 물리", "Ice physics", "마찰로 감속하는 돌을 목표 원에 멈추세요.", "Slide a stone and stop inside the target circle.", "#c9eef1", "curl"],
 ["game-076", "강 건너기", "River Crossing", "제약 전략", "Constraint strategy", "여행자와 여우를 안전하게 강 건너 보내세요.", "Bring travelers and foxes safely across the river.", "#c5e2b4", "river"],
 ["game-084", "고요한 박물관", "Museum Mystery", "잠입 탐험", "Stealth adventure", "경비원의 눈을 피해 보석을 찾아 탈출하세요.", "Avoid patrolling guards, collect a gem and escape.", "#e8c88d", "stealth"],
 ["game-098", "회전 도형", "Mosaic Atelier", "공간 조립", "Spatial assembly", "조각을 회전해 하나의 무늬를 완성하세요.", "Rotate pieces to fit a complete silhouette.", "#e5bfad", "shapes"],
 ["game-001", "네온 번개", "Neon Signal", "순발력 반응", "Reaction", "신호가 바뀌는 순간 정확하게 반응하세요.", "React only when the signal changes.", "#c7e6ad", "signal"],
 ["game-002", "반사 방패", "Mirror Beam", "빛 반사", "Optics puzzle", "거울을 회전해 실제 반사 경로를 연결하세요.", "Rotate mirrors to send a reflected beam to the crystal.", "#c3e4ef", "optics"],
 ["game-005", "정지선 챌린지", "Perfect Brake", "제동 액션", "Braking action", "속도를 조절해 자동차를 정지 구역에 멈추세요.", "Time the brake to stop inside the marked zone.", "#d7e8a0", "brake"],
 ["game-011", "컬러 슬라이드", "Picture Slide", "그림 슬라이드", "Picture puzzle", "빈칸으로 그림 조각을 옮겨 원래 그림을 복원하세요.", "Slide image tiles to restore the picture.", "#f1d5b5", "picture"],
 ["game-019", "공간 테트라", "Crystal Stack", "낙하 블록", "Falling blocks", "떨어지는 조각을 회전하고 배치해 줄을 없애세요.", "Rotate and place falling blocks to clear rows.", "#cfb9f5", "falling"],
 ["game-025", "카페 주문장", "Café Rush", "시간 관리", "Service timing", "손님의 음료와 간식 주문을 시간 안에 제공하세요.", "Serve each drink and snack order before time runs out.", "#f2cf99", "cafe"],
 ["game-026", "방 안의 기억", "Room Recall", "공간 기억", "Spatial recall", "잠깐 본 물건들을 원래 위치에 배치하세요.", "Restore the remembered positions of room objects.", "#d4e6c2", "room"],
 ["game-032", "두 장의 하루", "Spot Differences", "장면 비교", "Spot differences", "두 장면을 비교해 달라진 물건을 찾아보세요.", "Compare two scenes and find changed objects.", "#e4d5b0", "difference"],
 ["game-038", "눈금 탐험", "Measure Quest", "길이 추정", "Measurement", "기준 눈금을 보고 금색 막대의 길이를 맞추세요.", "Estimate the bar length against a reference scale.", "#f3d09f", "measure"],
 ["game-044", "이어말 공작소", "Word Chain", "끝말 연결", "Word chain", "마지막 글자로 시작하는 다음 단어를 고르세요.", "Choose a word that starts with the final letter.", "#e8d4a6", "chain"],
 ["game-047", "빈칸 우체통", "Context Mail", "문맥 어휘", "Context vocabulary", "문장의 뜻에 가장 잘 어울리는 단어를 채우세요.", "Choose the word that completes the sentence.", "#e7d4ad", "context"],
 ["game-051", "수열 금고", "Sequence Vault", "수열 추리", "Number patterns", "숫자 규칙을 읽고 숨은 값을 찾으세요.", "Find the missing term in each number pattern.", "#d2e0ed", "sequence"],
 ["game-056", "조각 분수", "Fraction Pieces", "분수 조립", "Fraction assembly", "조각을 선택해 목표 분수와 같은 양을 만드세요.", "Assemble pieces to match the target fraction.", "#f3d3a7", "fraction"],
 ["game-058", "장바구니 계산", "Market Change", "생활 계산", "Shopping arithmetic", "상품과 쿠폰을 계산해 정확한 거스름돈을 고르세요.", "Choose items and apply coupons to calculate exact change.", "#d0e7ae", "market"],
 ["game-060", "확률 주머니", "Probability Gems", "확률 비교", "Probability logic", "별이 차지하는 비율이 가장 큰 주머니를 고르세요.", "Choose the bag with the highest star proportion.", "#efd9aa", "chance"],
 ["game-064", "자석 미니볼", "Magnet Trail", "자석 물리", "Magnetic physics", "움직이는 자석으로 쇠구슬을 원 사이로 안내하세요.", "Guide the moving steel ball through magnetic gates.", "#bde5f0", "magnet"],
 ["game-067", "종이비행 교실", "Paper Glider", "비행 제어", "Glider control", "바람을 타고 움직이는 종이비행기를 원 사이로 날리세요.", "Steer a wind-driven paper glider through rings.", "#e6f0ba", "glider"],
 ["game-072", "빛나는 도시길", "City Route", "최단 경로", "Weighted shortest path", "비용이 가장 낮은 길을 찾아 목적지까지 이동하세요.", "Find the least-cost path through city nodes.", "#d7eca9", "route"],
 ["game-080", "소풍 가방", "Picnic Pack", "짐 최적화", "Packing strategy", "무게 제한 안에서 가장 유용한 짐을 골라보세요.", "Choose the most useful items within capacity.", "#e2dfa8", "pack"],
 ["game-091", "빛의 코드", "Cipher Lock", "코드 해독", "Cipher deduction", "위치와 개수 단서로 비밀 기호를 해독하세요.", "Deduce the secret symbols with exact and misplaced clues.", "#ecd1a2", "code"],
 ["game-004", "쌍손 레이스", "Dual Dash", "교차 반응", "Alternating reaction", "두 표적을 번갈아 빠르게 누르세요.", "Alternate two illuminated targets at speed.", "#f1ce8e", "duet"],
 ["game-007", "스피드 스위치", "Cargo Switch", "레일 타이밍", "Rail timing", "달리는 화물의 진행 레일을 선택하세요.", "Switch toward the moving cargo lane.", "#bfed9c", "switch"],
 ["game-009", "빙글 버튼", "Orbit Pulse", "회전 타이밍", "Orbit timing", "회전하는 빛이 목표에 들어올 때 누르세요.", "Pulse when the spinning light reaches its target.", "#fbd896", "orbit"],
 ["game-010", "터치 스프린트", "Firefly Sprint", "터치 액션", "Tap action", "빛나는 반딧불을 빠르게 찾아 누르세요.", "Catch the lit firefly quickly.", "#f2e292", "sprint"],
 ["game-016", "정원의 무늬", "Garden Repeat", "반복 패턴", "Repeat patterns", "꽃의 반복 무늬를 이어 심으세요.", "Plant a repeating floral pattern.", "#e9d9a7", "gardenpattern"],
 ["game-017", "행성 복구", "Planet Rings", "회전 고리", "Ring alignment", "세 별 조각을 맞춰 행성의 고리를 복원하세요.", "Align three rotating star fragments.", "#f0ceac", "rings"],
 ["game-018", "컬러 교환소", "Color Flood", "영역 색상", "Color territory", "이웃 색을 흡수해 전체 판을 하나로 만드세요.", "Flood neighboring colors until the board matches.", "#d1e8a2", "flood"],
 ["game-020", "길찾는 타일", "One Stroke Trail", "연결 퍼즐", "One stroke puzzle", "숫자의 길을 한 번에 이어가세요.", "Follow the numbered trail in one stroke.", "#e5d7aa", "stroke"],
 ["game-022", "숫자 불꽃", "Digit Flash", "숫자 기억", "Digit memory", "잠깐 빛나는 숫자 열을 기억하세요.", "Remember a briefly glowing number sequence.", "#f6de91", "flashdigits"],
 ["game-023", "사라진 소품", "Missing Keepsake", "물건 기억", "Object recall", "잠시 후 사라진 물건을 찾아보세요.", "Find the object that disappears.", "#e5d4b0", "missing"],
 ["game-027", "도형 분류소", "Shape Sorting", "분류 퍼즐", "Sorting puzzle", "모양과 색이 모두 같은 분류함을 찾아 물건을 정리하세요.", "Sort queued objects by matching both shape and color.", "#f3d993", "sortshape"],
 ["game-028", "빛바랜 팔레트", "Fading Palette", "색 기억", "Color memory", "사라지는 색을 순서대로 기억하세요.", "Remember the fading colors in order.", "#c4d6fa", "fadecolor"],
 ["game-029", "기억 배달원", "Memory Post", "순서 기억", "Spatial memory", "편지를 배달할 집의 순서를 기억하세요.", "Remember the delivery houses in order.", "#e7c791", "mailpath"],
 ["game-030", "거꾸로 암호", "Reverse Code", "역순 기억", "Reverse memory", "암호 기호를 반대 순서로 입력하세요.", "Enter the remembered symbols in reverse order.", "#e5b785", "reversecode"],
 ["game-033", "그림자 탐정", "Silhouette Detective", "윤곽 관찰", "Silhouette recognition", "회전된 그림자의 실제 물건을 찾아보세요.", "Identify the real object in the rotated silhouette.", "#e5d6ac", "silhouette"],
 ["game-035", "대칭의 비밀", "Symmetry Secret", "대칭 관찰", "Symmetry puzzle", "거울 같은 무늬 사이에서 오류를 찾으세요.", "Find the defect in the mirrored pattern.", "#b9eddd", "symmetry"],
 ["game-036", "풍경 조각 찾기", "Scene Fragment", "부분 관찰", "Fragment puzzle", "풍경 조각이 있었던 위치를 찾아보세요.", "Find the original position of the scene fragment.", "#d9edb6", "cropfind"],
 ["game-037", "그라데이션 감별사", "Shade Match", "색상 비교", "Shade comparison", "표본과 정확히 같은 밝기의 색조를 찾으세요.", "Match the exact hue and brightness.", "#f1d7b0", "shade"],
 ["game-040", "사라진 별빛", "Missing Moving Dot", "움직임 관찰", "Moving-dot tracking", "움직이던 빛점 중 사라진 하나를 찾으세요.", "Track moving lights and identify the missing dot.", "#dbc9ff", "missingdot"],
 ["game-042", "첫소리 도서관", "First Sound Library", "초성·첫글자", "First-sound word", "제시된 첫소리로 시작하는 단어를 찾으세요.", "Choose the word beginning with the displayed sound.", "#f5d9a3", "initialsound"],
 ["game-043", "낱말 미로", "Letter Maze", "언어", "Word games", "맞닿은 글자를 연결하여 낱말의 길을 완성하세요.", "Trace a complete word across adjacent letter tiles.", "#f3d4a0", "lettermaze"],
 ["game-045", "반대말 짝꿍", "Opposite Match", "언어", "Word games", "뜻이 반대인 낱말을 찾아 짝을 맞추세요.", "Find and match the opposite word.", "#ffe1a3", "antonyms"],
 ["game-046", "비슷한 뜻 모으기", "Meaning Garden", "언어", "Word games", "기준 낱말과 뜻이 비슷한 두 낱말을 고르세요.", "Collect the two words with similar meanings.", "#e9e9a4", "synonyms"],
 ["game-049", "합성어 공방", "Compound Workshop", "언어", "Word games", "두 낱말과 뜻의 단서를 맞춰 합성어를 만드세요.", "Combine two words using a meaning clue.", "#ffde9c", "compounds"],
 ["game-050", "소리 조각", "Syllable Split", "언어", "Word games", "글자를 소리 마디로 나누고 구분 위치를 확인하세요.", "Split words into spoken syllables.", "#ffe7b0", "syllables"],
 ["game-054", "진실의 순서", "Deduction Desk", "수리·논리", "Math & logic", "참인 단서를 활용해 유일한 순서를 찾아보세요.", "Deduce the only order consistent with all clues.", "#f0d4a4", "truth"],
 ["game-057", "좌표 항해", "Coordinate Navigator", "수리·논리", "Math & logic", "가로 x와 세로 y 좌표로 목표 항로를 표시하세요.", "Plot the stated x and y coordinates on a map.", "#e8f4ac", "coordinates"],
 ["game-059", "정확한 동전", "Exact Coin Market", "수리·논리", "Math & logic", "제한된 동전으로 목표 금액을 정확히 만드세요.", "Make the exact amount with limited coins.", "#f8dfa0", "coins"],
 ["game-066", "고리 던지기", "Carnival Ring Toss", "물리·조준", "Physics & aim", "힘과 각도로 실제 중력 궤적을 조절해 고리를 거세요.", "Aim a ballistic ring toss with adjustable angle and power.", "#ffe8a3", "ringtoss"],
 ["game-068", "도르래 균형", "Pulley Balance", "물리·조준", "Physics & aim", "하중과 로프 수에 맞춰 추를 조절해 균형을 이루세요.", "Choose and test the counterweight for a balanced pulley.", "#ffdfa0", "pulley"],
 ["game-069", "중력 수로", "Gravity Waterworks", "물리·조준", "Physics & Aim", "물길을 선택해 각 저장조를 정확히 채우세요.", "Route flowing water to each tank without overflow.", "#78d5e9", "valves"],
 ["game-073", "이웃 정원", "Garden Neighbors", "경로·전략", "Route & Strategy", "서로 다른 꽃이 이웃하도록 정원을 채우세요.", "Plant a garden with no matching adjacent plants.", "#a9d5a0", "garden"],
 ["game-074", "동물 보호소", "Shelter Planner", "경로·전략", "Route & Strategy", "동물의 종류와 크기에 맞는 공간을 배정하세요.", "Assign animals to suitable shelter space.", "#dfbf94", "shelter"],
 ["game-077", "전력 균형실", "Power Balance", "경로·전략", "Route & Strategy", "필수 장비를 켜고 정해진 전력만 사용하세요.", "Power critical equipment and balance the load exactly.", "#e8c56d", "power"],
 ["game-078", "마감 배송", "Deadline Dispatch", "경로·전략", "Route & Strategy", "마감과 거리를 계산해 제시간에 배송하세요.", "Deliver every order before its deadline.", "#93ccd5", "delivery"],
 ["game-079", "저수조 계량", "Reservoir Measure", "경로·전략", "Route & Strategy", "두 물통으로 목표 부피를 만들어보세요.", "Measure the exact target volume with two reservoirs.", "#9acded", "reservoir"],
 ["game-082", "열쇠 미로", "Keys and Locks", "미로·모험", "Maze & Adventure", "열쇠를 주워 잠긴 문을 열고 출구에 도착하세요.", "Collect keys, unlock doors and reach the exit.", "#c9b1e9", "keymaze"],
 ["game-083", "하늘 점프", "Sky Platform", "미로·모험", "Maze & Adventure", "발판 위치를 겨냥해 위로 점프하세요.", "Aim for the next platform and jump upward.", "#81cee9", "platform"],
 ["game-085", "신호 레버", "Lever Signals", "미로·모험", "Maze & Adventure", "레버를 바꿔 목표 신호를 맞추세요.", "Toggle levers to match the required signal.", "#efb987", "levers"],
 ["game-086", "보급의 길", "Supply Trail", "미로·모험", "Maze & Adventure", "식량과 물을 관리해 유물과 함께 캠프에 도착하세요.", "Manage supplies and reach camp with enough relics.", "#c5c68a", "trail"],
 ["game-087", "등불의 회랑", "Lantern Corridor", "등불 탐험", "Lantern maze", "등불 주변만 보이는 회랑을 탐험하세요.", "Explore a corridor lit only by your lantern.", "#f4dcad", "lanternpath"],
 ["game-088", "움직이는 벽", "Clockwork Walls", "이동 장벽", "Clockwork maze", "열리고 닫히는 문 사이로 지나가세요.", "Time your way through opening and closing walls.", "#cfecaa", "movingwalls"],
 ["game-089", "구름 포털", "Cloud Portals", "순간 이동", "Portal puzzle", "같은 문자 포털을 통과하며 섬을 건너세요.", "Warp across islands using matching portals.", "#dccef3", "portaljump"],
 ["game-090", "나침반 섬", "Compass Island", "방위 추리", "Compass bearings", "나침반이 돌아가면 새로운 방향을 찾아보세요.", "Find the new bearing after an indicated turn.", "#f2d5a0", "compass"],
 ["game-094", "리본 웨이브", "Ribbon Wave", "실시간 추적", "Ribbon tracing", "움직이는 리본을 따라 연을 조종하세요.", "Steer your kite along a moving ribbon.", "#d9edb7", "ribbon"],
 ["game-095", "컬러 루프", "Color Loops", "순환 퍼즐", "Cyclic tiles", "각 줄의 색 타일 순서를 목표와 맞추세요.", "Rotate color strips to match their order.", "#eed1ab", "colorloop"],
 ["game-096", "박자 조각", "Shape Beats", "시각 박자", "Visual timing", "빛난 도형의 순서와 박자를 기억하세요.", "Recall the shapes on each visual beat.", "#d6e7a4", "beatshape"],
 ["game-097", "두 빛의 리듬", "Twin Pulse", "이중 타이밍", "Dual timing", "서로 다른 속도의 두 빛을 제자리에 고정하세요.", "Lock two lights moving at different speeds.", "#f8dab8", "bilateral"],
 ["game-099", "비트 격자", "Bit Parity", "행열 논리", "Bit logic", "행과 열을 뒤집어 목표 비트 그림을 만드세요.", "Flip rows and columns to match the target pattern.", "#c5e5cf", "bitparity"],
 ["game-100", "빛띠 합성", "Light Spectrum", "RGB 합성", "RGB mixing", "세 빛의 밝기를 조절해 목표 색을 만드세요.", "Mix light intensities to match the target color.", "#d9dbfa", "colorblend"]
].map(([id,title,titleEn,category,categoryEn,description,descriptionEn,accent,theme])=>({id,title,titleEn,category,categoryEn,description,descriptionEn,accent,theme}));
export const premiumIds=new Set(premiumGames.map(g=>g.id));
export async function inspectArcade(contentDirectory,sourceDirectory){
 const categories=JSON.parse(await readFile(path.join(contentDirectory,'arcade.json'),'utf8'));
 const files=new Set(await readdir(path.join(sourceDirectory,'arcade/play')));
 const expected=categories.flatMap(c=>c.games.map(g=>({...g,category:c.category,categoryEn:c.categoryEn,categoryNumber:c.number,accent:c.accent})));
 if(categories.length!==10||categories.some(c=>c.games.length!==10)||expected.length!==100||new Set(expected.map(g=>g.id)).size!==100||new Set(expected.map(g=>g.title)).size!==100)throw Error('Invalid arcade catalog');
 const games=expected.filter(g=>files.has(g.id+'.html'));
 for(const f of files)if(!games.some(g=>g.id+'.html'===f))throw Error('Unexpected arcade asset '+f);
 const premiumFiles=new Set(await readdir(path.join(sourceDirectory,'arcade/premium')));
 if(premiumFiles.size!==premiumGames.length||premiumGames.some(g=>!premiumFiles.has(g.id+'.html')||!games.some(x=>x.id===g.id)))throw Error('Premium inventory mismatch');
 return {categories,games};
}
function l(ko,en){return ' data-premium-ko="'+esc(ko)+'" data-premium-en="'+esc(en)+'"';}
const bilingual=(tag,ko,en,attrs='')=>'<'+tag+attrs+l(ko,en)+'>'+esc(ko)+'</'+tag+'>';
const pic=g=>'/assets/img/arcade-premium/'+g.id+'.webp?v=worlds-20261231-100';
function shell({body,route,seo}){return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#071321"><link rel="stylesheet" href="/assets/css/arcade.css?v=quality-20261230-1"><link rel="stylesheet" href="/assets/css/premium-hub.css?v=5">${seo}</head><body class="arcade-body quality-body" data-arcade-route="${route}"><header class="arcade-header site-header"><a href="/" class="arcade-brand" aria-label="DAILY TEST LAB"><b>D</b><span>DAILY TEST LAB<small>ARCADE</small></span></a><nav><a href="/arcade/" data-i18n="games">게임</a><a href="/test/" data-i18n="tests">테스트</a><a href="/vote/" data-i18n="balance">밸런스</a><a href="/my/" data-i18n="records">내 기록</a></nav></header><main class="arcade-main">${body}</main><footer class="arcade-footer"><strong>DAILY TEST LAB</strong><a href="/legal/privacy/" data-i18n="privacy">개인정보처리방침</a><a href="/contact/" data-i18n="contact">문의</a></footer><script type="module" src="/assets/js/arcade.js?v=quality-20261231-100"></script>${route==='hub'?'<script type="module" src="/assets/js/premium-hub-filter.js?v=1"></script>':''}</body></html>`}
function card(g,i){return `<a href="/arcade/${g.id}/" class="quality-card" data-quality-id="${g.id}" data-quality-order="${i}" data-quality-genre="${Math.floor((Number(g.id.slice(-3))-1)/10)+1}" data-quality-lookup="${esc([g.title,g.titleEn,g.category,g.categoryEn,g.description,g.descriptionEn].join(' '))}" style="--game-accent:${g.accent}"><div class="quality-image"><img src="${pic(g)}" alt="" width="480" height="320" ${i===0?'loading="eager"':'loading="lazy"'} decoding="async"><span class="quality-index">${String(i+1).padStart(2,'0')}</span><span class="quality-play" aria-hidden="true">▶</span></div><div class="quality-caption">${bilingual('small',g.category,g.categoryEn)}${bilingual('h3',g.title,g.titleEn)}${bilingual('p',g.description,g.descriptionEn)}<span class="quality-label" ${l('무료 플레이','Free play')}>무료 플레이</span></div></a>`;}
export function renderArcadeHomepage(games){if(!games.length)return'';return`<section class="arcade-home-promo quality-home" aria-labelledby="arcade-home-title"><div class="arcade-home-copy"><p>DAILY TEST LAB / ARCADE</p><h2 id="arcade-home-title"><strong>${premiumGames.length}</strong> <span${l('가지 대표 게임','signature games')}>가지 대표 게임</span></h2><p${l('공 튕기기부터 미로 탐험까지. 로그인 없이 바로 즐겨보세요.','From ball bounce to maze exploring. Jump straight into a free game.')}>공 튕기기부터 미로 탐험까지. 로그인 없이 바로 즐겨보세요.</p><a class="arcade-home-cta" href="/arcade/"${l('게임 고르기','Choose a game')}>게임 고르기</a></div><div class="arcade-home-preview">${premiumGames.slice(0,2).map(g=>`<a href="/arcade/${g.id}/"><img src="${pic(g)}" width="480" height="320" alt="" decoding="async">${bilingual('strong',g.title,g.titleEn)}</a>`).join('')}</div></section>`}
export async function writeArcade({outputDirectory,games,seoFor}){
 if(!games.length)return[];
 const hero=premiumGames[0];
 const collections=[
 {id:'action',ko:'액션 · 타이밍',en:'Action & timing',themes:['bounce','runner','brick','aim','rhythm','comets','surf','trains','catch','curl','signal','brake','falling','cafe','magnet','glider','duet','switch','orbit','sprint','ringtoss','pulley','valves']},
 {id:'puzzles',ko:'두뇌 · 전략',en:'Puzzles & strategy',themes:['blocks','pipes','words','islands','fusion','scale','seats','mirror','lights','spacing','sudoku','river','shapes','optics','picture','chain','context','sequence','fraction','market','chance','route','pack','code','gardenpattern','rings','flood','stroke','initialsound','lettermaze','antonyms','synonyms','compounds','syllables','truth','coordinates','coins','garden','shelter','power','delivery','reservoir','ribbon','colorloop','beatshape','bilateral','bitparity','colorblend']},
 {id:'explore',ko:'관찰 · 탐험',en:'Observe & explore',themes:['memory','hidden','maze','shadow','stars','track','stealth','room','difference','measure','flashdigits','missing','sortshape','fadecolor','mailpath','reversecode','silhouette','symmetry','cropfind','shade','missingdot','keymaze','platform','levers','trail','lanternpath','movingwalls','portaljump','compass']}
 ];
 const nav=collections.map(c=>'<a href="#collection-'+c.id+'"'+l(c.ko,c.en)+'>'+c.ko+'</a>').join('');
 const genres=[['순발력','Reflex'],['타일 퍼즐','Tile puzzles'],['기억력','Memory'],['관찰력','Observation'],['언어','Words'],['수리·논리','Logic'],['물리·조준','Physics'],['경로·전략','Strategy'],['미로·모험','Adventure'],['시각 패턴','Patterns']];
 const filters=`<div class="quality-filter"><div class="quality-search-row"><label for="quality-search"${l('게임 검색','Find a game')}>게임 검색</label><input id="quality-search" type="search" autocomplete="off" placeholder="게임 이름 또는 장르"><a id="quality-daily-link" href="/arcade/game-062/"${l('오늘의 도전 게임','Daily challenge game')}>오늘의 도전 게임</a></div><div class="quality-filter-tabs" role="group" aria-label="Game filters">${[['featured','추천','Featured'],['new','최근 추가','New games'],['all','전체','All games'],...genres.map((g,i)=>[String(i+1),...g])].map(([id,ko,en])=>'<button type="button" data-quality-filter="'+id+'"'+l(ko,en)+' aria-pressed="false">'+ko+'</button>').join('')}</div><p id="quality-filter-status" role="status" aria-live="polite"></p></div>`;
 const grids=collections.map(c=>{const list=premiumGames.filter(g=>c.themes.includes(g.theme));return '<section id="collection-'+c.id+'" class="quality-collection"><h3'+l(c.ko,c.en)+'>'+c.ko+'</h3><div class="quality-grid">'+list.map(g=>card(g,premiumGames.indexOf(g))).join('')+'</div></section>'}).join('');

 const hubSeo=seoFor('/arcade/','DAILY TEST LAB | 100가지 무료 대표 게임','공 튕기기, 우주 액션, 기차 관제, 수리 퍼즐, 낱말, 미로 등 검수된 대표 게임 100종. 회원가입 없이 무료로 즐기고 개인 기록에 도전하세요.');
 const hub=shell({route:'hub',seo:hubSeo,body:`<section class="quality-hero"><div class="quality-hero-copy"><p class="quality-kicker">DAILY TEST LAB · ARCADE</p><h1${l('오늘은 한 판 제대로.','Make time for a good game.')}>오늘은 한 판 제대로.</h1><p${l('규칙은 간단하고, 플레이할수록 손에 익는 백 가지 게임. 원하는 게임을 골라 시작해 보세요.','One hundred games with simple rules and room to improve. Pick one and start playing.')}>규칙은 간단하고, 플레이할수록 손에 익는 백 가지 게임. 원하는 게임을 골라 시작해 보세요.</p><a class="arcade-button" href="/arcade/${hero.id}/"${l('달빛 구슬 시작','Play Moonbounce')}>달빛 구슬 시작</a><div class="quality-note"><span${l('회원가입 없음','No sign-up')}>회원가입 없음</span><span${l('모바일·PC','Mobile & PC')}>모바일·PC</span><span${l('개인 기록','Personal best')}>개인 기록</span></div></div><a class="quality-hero-image" href="/arcade/${hero.id}/"><img src="${pic(hero)}" alt="" width="480" height="320" fetchpriority="high"><span>PLAY ▶</span></a></section><section class="quality-gallery" aria-labelledby="quality-title"><div class="quality-section-head"><div><p class="quality-kicker">PLAY SOMETHING GOOD</p><h2 id="quality-title"${l('대표 게임 100종','One hundred signature games')}>대표 게임 100종</h2></div><span id="premium-local-completions" class="quality-count">0 / 100</span></div><nav class="quality-collections-nav">${nav}</nav>${filters}${grids}<div id="quality-page-nav" class="quality-page-nav" hidden><button type="button" id="quality-page-prev"${l("이전","Previous")}>이전</button><span id="quality-page-label">1 / 1</span><button type="button" id="quality-page-next"${l("다음","Next")}>다음</button></div></section><section class="quality-extra"><h2${l('다른 놀이도 즐겨보세요','Explore more ways to play')}>다른 놀이도 즐겨보세요</h2><a href="/test/" data-i18n="tests">심리테스트</a><a href="/vote/" data-i18n="balance">밸런스 게임</a><a href="/game/" data-i18n="gameList">기존 미니게임</a></section>`});
 await mkdir(path.join(outputDirectory,'arcade'),{recursive:true});await writeFile(path.join(outputDirectory,'arcade/index.html'),hub);
 for(const original of games){
  const upgraded=premiumGames.find(g=>g.id===original.id),g=upgraded||original,route='/arcade/'+g.id+'/',playPath='/arcade/'+(upgraded?'premium':'play')+'/'+g.id+'.html';
  const seo=seoFor(route,g.title+' | 무료 '+g.category+' 게임 | DAILY TEST LAB',g.description,g,!!upgraded);
  const title=upgraded?bilingual('h1',g.title,g.titleEn):`<h1 data-i18n="${g.id.replace('-','')}title">${esc(g.title)}</h1>`;
  const desc=upgraded?bilingual('p',g.description,g.descriptionEn):`<p data-i18n="${g.id.replace('-','')}description">${esc(g.description)}</p>`;
  const warning=upgraded?'':`<p class="quality-archive-note"${l('기존 게임 · 개선 검수 대기 중입니다. 대표 게임 100종을 먼저 만나보세요.','Legacy game · Awaiting quality review. Try the one hundred featured games first.')}>기존 게임 · 개선 검수 대기 중입니다. 대표 게임 100종을 먼저 만나보세요.</p>`;
  let related=upgraded?premiumGames.filter(x=>x.id!==g.id).slice(0,3):[];
  const body=`<a class="arcade-back" href="/arcade/"${l('← 대표 게임 목록','← Featured games')}>← 대표 게임 목록</a>${warning}<section class="arcade-game-heading quality-game-heading${upgraded?' quality-premium-heading':''}" style="--accent:${esc(g.accent)}"><p${l(g.category,g.categoryEn)}>${esc(g.category)}</p>${title}${desc}</section><section class="arcade-play-wrap" aria-label="${esc(g.title)}"><iframe class="arcade-play" title="${esc(g.title)}" src="${playPath}" data-game-id="${g.id}" data-edition="${upgraded?'premium':'legacy'}" data-legacy-title="${esc(original.title)}" data-legacy-title-en="${esc(original.titleEn)}" data-legacy-description="${esc(original.description)}" data-legacy-description-en="${esc(original.descriptionEn)}" sandbox="allow-scripts allow-same-origin allow-modals" allow="clipboard-write; web-share" referrerpolicy="same-origin"></iframe></section><div class="arcade-game-tools"><button type="button" id="arcade-share" class="arcade-button" data-i18n="arcadeShare">링크 공유</button><button type="button" id="arcade-copy" class="arcade-button secondary" data-i18n="arcadeCopy">링크 복사</button><p id="arcade-share-status" aria-live="polite"></p><p id="arcade-result-status" aria-live="polite"></p></div><section class="arcade-help"><h2 data-i18n="arcadeRules">게임 방법</h2>${desc}<p data-i18n="arcadePlayInfo">게임 안의 안내를 확인하고 시작하세요.</p><p data-i18n="arcadeRecordInfo">실제 완료 기록은 이 기기에만 저장됩니다.</p><p data-i18n="arcadeFreePlay">회원가입이나 구매는 필요하지 않습니다.</p>${upgraded?`<p class="quality-legacy-link"><a href="/arcade/play/${g.id}.html"${l('기존 버전 및 기존 기록 열기','Open original version and legacy records')}>기존 버전 및 기존 기록 열기</a></p>`:''}</section>${related.length?`<section class="quality-gallery"><h2${l('다른 대표 게임','More signature games')}>다른 대표 게임</h2><div class="quality-grid">${related.map(card).join('')}</div></section>`:''}`;
  const dir=path.join(outputDirectory,'arcade',g.id);await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'index.html'),shell({route:g.id,seo,body}));
 }
 return ['/arcade/',...premiumGames.map(g=>'/arcade/'+g.id+'/')];
}
