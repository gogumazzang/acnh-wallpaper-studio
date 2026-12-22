import type { OptionItem } from './options';

/**
 * 함께하는 포즈 (2026-12-22 사용자 요청). 사용자가 보여 준 포즈 그림의 동작만 글로 옮겼다.
 * 그림 자체는 재배포가 금지된 것이 있어 저장소에도 이미지 도구에도 넣지 않는다.
 * 변장(붕어빵, 마녀, 늑대, 산타 등)은 머리에 쓰는 것만 더한다: 캐릭터의 옷과 얼굴을 그대로 두기 위해서다.
 * solo가 없으면 2명 이상이 하는 동작이고, 글은 인원이 늘어도 어색하지 않게 적는다.
 */
export type PoseItem = OptionItem & {
  /** 거대한 물건을 타거나 떠다니는 장면: 게임 화면 문구와 '발은 땅에' 조건을 쓰지 않는다 */
  imaginary?: boolean;
  /** 두 사람 사이의 동작. 3명 이상이면 나머지는 옆에서 지켜보게 한다 */
  pair?: boolean;
  /** 1명이어도 되는 포즈 */
  solo?: boolean;
};

export const POSES: PoseItem[] = [
  {
    id: 'pose-tree',
    ko: '트리 앞에서 손잡기',
    pair: true,
    en: 'Two characters stand side by side in front of a big decorated Christmas tree with a star on top, holding hands between them. One carries a large sack of presents over the shoulder and glances sideways with a shy look, the other laughs happily with one foot kicked back. Wrapped presents lie on the snow beside the tree',
  },
  {
    id: 'pose-wreath',
    ko: '리스 안에서 선물 건네기',
    pair: true,
    en: 'A huge round Christmas wreath of green leaves, red berries and ribbons frames the scene, and two characters are inside the ring. One sits on the ground holding up a round gift box with both hands and a bright smile, the other bends forward to look at the gift, a little surprised. Every face stays inside the ring and fully visible',
  },
  {
    id: 'pose-santa',
    ko: '산타 모자와 루돌프 뿔',
    pair: true,
    en: 'A huge round Christmas wreath of green leaves, red berries, golden bells and red ribbons frames the scene, and two characters are inside the ring on soft snow. One wears a red Santa hat with white trim and holds out a round gift box with both hands. The other wears a small headband with two brown reindeer antlers and reaches both arms toward the gift with a delighted smile. Only the headwear is added: ears stay visible, noses and usual outfits stay unchanged. Every face stays inside the ring and fully visible',
  },
  {
    id: 'pose-blanket',
    ko: '담요 덮고 꾸벅꾸벅',
    pair: true,
    en: 'In a cozy room with a small Christmas tree, a window and bunting flags on the wall, two characters sit close together on a round rug, sharing one big soft blanket over their legs. One has dozed off with a peaceful smile, leaning on the other, who stays awake and looks at them gently. An opened gift box lies beside them',
  },
  {
    id: 'pose-squeeze',
    ko: '옆에서 와락 안기',
    pair: true,
    en: 'One character throws both arms around the other from the side and squeezes tightly, cheek pressed softly against the other\'s head. The hugged one leans a little under the squeeze with a proud, happy grin. Heads and faces keep their normal round shape',
  },
  {
    id: 'pose-taiyaki',
    ko: '붕어빵 머리 뜯어먹기',
    pair: true,
    en: 'One character wears a big chubby taiyaki hat on the head: a whole golden-brown baked fish-shaped pastry like a round hood, with a round pastry eye, embossed scales, small fins and a fish tail, the face fully visible through its opening and the usual outfit unchanged below, with a proud little smile. The other holds the pastry hat with both arms and playfully nibbles its edge as if it were a real snack, leaving one small bite mark that shows a little red bean filling. Only the pastry is bitten, never the face, and nothing stretches',
  },
  {
    id: 'pose-nibble',
    ko: '볼 앙 물기',
    pair: true,
    en: 'One character leans in from the side and playfully pretends to nibble the other\'s round cheek with a mischievous smile, holding on with both arms. The other sits still with a grumpy little pout, looking sideways. The cheek and both faces keep their normal shape, no stretching',
  },
  {
    id: 'pose-mochi',
    ko: '볼 쭈욱 늘어나기',
    pair: true,
    en: 'Two characters sit side by side. One playfully nibbles the other\'s round cheek, and that one cheek bulges sideways like a piece of thick soft mochi: short, plump, smooth and rounded, the same solid color as the rest of the face, with a clean outline, no streaks and no blur. Only the cheek stretches: the eyes, nose, mouth and head keep their normal shape. The stretched one sits calmly with a slightly grumpy, unimpressed face, the other looks mischievous and holds on with both arms',
  },
  {
    id: 'pose-lantern',
    ko: '랜턴 들고 밤 산책',
    pair: true,
    en: 'At night under a starry sky with a bright moon, two characters walk close together holding hands, each holding up a small glass lantern with a glowing candle in the outer hand. One looks a little nervous and blushes, the other looks at them calmly to reassure them. Warm lantern light falls on their faces',
  },
  {
    id: 'pose-flower',
    ko: '꽃 건네기',
    pair: true,
    en: 'One character stretches both arms forward to offer a small bouquet of flowers with an eager, brave face. The other leans down toward the flowers with sparkling, delighted eyes, one hand raised in happy surprise. Seen from the side, with a clear space around the bouquet between them',
  },
  {
    id: 'pose-swimring',
    ko: '튜브 끼고 아이스크림',
    pair: true,
    en: 'On a sunny beach, two characters run forward side by side, shoulders touching, each with one leg kicked back. One wears a round swim ring around the waist over the usual outfit and laughs, the other eats an ice pop held in one hand',
  },
  {
    id: 'pose-cheekpoke',
    ko: '서로 볼 콕',
    pair: true,
    en: 'Two characters stand face to face very close, each reaching out one arm to poke the other\'s cheek at the same time, the two arms crossing in the middle. Both look at the viewer with playful faces. Seen from the waist up, both heads fully visible',
  },
  {
    id: 'pose-cake',
    ko: '거대 과일 케이크',
    imaginary: true,
    en: 'The characters are tiny on top of one giant fruit dessert piled with huge strawberries, blueberries, peach slices and cream. One lies on top hugging and nibbling a big piece of fruit with a blissful face, and another clings to the edge with a surprised look because a giant fork is lifting a strawberry away above them',
  },
  {
    id: 'pose-dandelion',
    ko: '민들레 타고 날기',
    imaginary: true,
    en: 'The characters are tiny and ride through the sky on one giant dandelion: they sit on its long green leaf and hold on tight to the stem, while fluffy white dandelion seeds float all around them. One looks down in wonder, and another holds the edge of the leaf with legs swinging in the air',
  },
  {
    id: 'pose-cauldron',
    ko: '호박 수프 솥 소동',
    pair: true,
    en: 'A big round purple cauldron has tipped over on its side and thick orange pumpkin soup spills out with candies and vegetables. One character sits in the opening of the cauldron, covered in soup up to the chest, with a teary, shocked face. The other stands beside it holding a small magic wand, one hand over the mouth in an oops expression',
  },
  {
    id: 'pose-pumpkin',
    ko: '할로윈 호박 바구니',
    en: 'A Halloween evening: the characters stand in a row, each in their usual outfit and carrying a small jack-o\'-lantern candy basket. One grins excitedly with a hand on the cheek, and another peeks out from behind a giant carved pumpkin with a deadpan face',
  },
  {
    id: 'pose-costume',
    ko: '할로윈 모자 변장',
    en: 'A Halloween evening: the characters stand side by side, each holding a small jack-o\'-lantern candy basket and wearing one different piece of Halloween headwear: a gray wolf hood with pointed ears, a purple witch hat, or a round orange pumpkin cap with a green stem. One makes a playful growling pose with a raised hand, another grins excitedly. Only the headwear is added: every face and the characters\' own ears stay visible, and the usual outfits stay unchanged',
  },
  {
    id: 'pose-witch',
    ko: '마녀 모자와 호박 수프',
    pair: true,
    en: 'A big round purple cauldron has tipped over on its side and thick orange pumpkin soup spills out with candies. One character sits in the opening of the cauldron, covered in soup up to the chest, with a teary, funny crying face. The other stands beside it wearing a purple witch hat and holding a small magic wand, one hand at the mouth in an oops expression. Only the hat is added: the ears stay visible and the usual outfit stays unchanged',
  },
  {
    id: 'pose-quilt',
    ko: '이불 말고 귤 먹기',
    en: 'In a cozy room, the characters sit on the floor leaning on each other in a row, each wrapped up in a thick patterned quilt like a round bundle with only the face, head and hands showing. One is peeling a mandarin orange and another has fallen asleep. An open laptop with a plain glowing screen and a few mandarins are on the floor in front of them',
  },
  {
    id: 'pose-drink',
    ko: '거대 음료 잔에서 놀기',
    imaginary: true,
    en: 'The characters are tiny and play around one giant glass of orange fruit punch with big ice cubes, a straw, orange slices and a paper umbrella. One floats in the drink with both arms resting on the rim of the glass, and another sits on the rim holding the paper umbrella. Big orange slices float in the background',
  },
  {
    id: 'pose-shark',
    ko: '상어 인형 안고 졸기',
    solo: true,
    en: 'Lying on the tummy and hugging a big long shark plush toy with both arms, chin sunk into the soft plush, dozing off with sleepy closed eyes and rosy cheeks. The face stays above the plush and fully visible',
  },
  {
    id: 'pose-mat',
    ko: '돗자리에 나란히 엎드리기',
    pair: true,
    en: 'Two characters lie on their tummies side by side on one big square mat with a simple two-color check, no pictures on it, heads toward the viewer and close together, chins resting on folded arms. One looks lazily at the viewer with half-open eyes, the other has fallen asleep. Low camera, both faces fully visible',
  },
  {
    id: 'pose-futon',
    ko: '이불 속에서 뒹굴뒹굴',
    pair: true,
    en: 'Two characters lie on their tummies side by side under one thick fluffy quilt that covers their backs like a cave, only the heads and hands peeking out toward the viewer. One rests the chin on both hands with a bright smile, the other is melting into sleep. On the floor in front of them are open books with plain blank pages, a handheld game console without logos and a few mandarins',
  },
  {
    id: 'pose-balls',
    ko: '큰 공에 앉아 인사',
    pair: true,
    en: 'Two characters sit side by side, each on top of a big plain round ball, leaning on each other. Each raises one hand beside the face in a cheerful greeting and rests the other hand on the ball between the knees. One laughs with a wide smile, the other tilts the head and smiles softly. Simple rounded in-game hands',
  },
  {
    id: 'pose-sleep',
    ko: '인형 안고 낮잠',
    pair: true,
    en: 'Two characters nap side by side in a big soft bed with frilly pillows, tucked under one blanket with heart patches that covers them from the chest down, with the legs and feet completely hidden under it. Each hugs a small stuffed toy above the blanket, one a bunny plush and one a teddy bear plush, sleeping peacefully. Seen slightly from above, both faces fully visible',
  },
  {
    id: 'pose-cushion',
    ko: '쿠션 아지트에서 간식',
    pair: true,
    en: 'Two characters sit facing each other on a soft blanket surrounded by big cushions, each holding a small teddy bear plush on the lap and chatting happily. Between them is a small tray with a bowl of snacks and two cups of juice. Paper moon, star and heart ornaments hang on strings from above',
  },
];

export const findPose = (id: string | null) => POSES.find((p) => p.id === id);
