/**
 * recipes.js — 菜谱知识库
 * 内置 30 道常见中式菜谱与规范化食材库，供推荐算法使用。
 */
(function (global) {
  'use strict';

  // 食材角色权重：主料最重要，辅料次之，调料可替代性最强
  var ROLE_WEIGHT = { main: 0.6, aux: 0.3, seasoning: 0.1 };
  var ROLE_LABEL = { main: '主料', aux: '辅料', seasoning: '调料' };

  // 规范化食材库（按类别分组，避免"番茄/西红柿"这类别名不一致）
  var INGREDIENT_LIBRARY = {
    '肉蛋水产': ['鸡蛋', '猪肉', '鸡肉', '牛肉', '虾', '鱼'],
    '蔬菜菌菇': ['西红柿', '土豆', '青椒', '白菜', '茄子', '豆角', '蘑菇', '胡萝卜', '黄瓜', '洋葱', '韭菜', '南瓜', '冬瓜', '玉米', '西兰花', '木耳', '香菇'],
    '主食豆制': ['豆腐', '粉丝', '米饭', '面条', '花生', '紫菜'],
    '葱姜蒜椒': ['葱', '姜', '蒜', '干辣椒', '花椒', '八角'],
    '基础调料': ['盐', '糖', '酱油', '醋', '料酒', '蚝油', '豆瓣酱', '淀粉', '香油', '食用油']
  };

  function ing(name, amount, role) {
    return { name: name, amount: amount, role: role };
  }

  var RECIPES = [
    {
      id: 'r01', name: '西红柿炒鸡蛋', category: '家常菜', time: 15, difficulty: 1,
      tags: ['下饭', '快手', '经典'],
      ingredients: [ing('鸡蛋', '3 个', 'main'), ing('西红柿', '2 个', 'main'), ing('葱', '少许', 'aux'), ing('糖', '半勺', 'seasoning'), ing('盐', '适量', 'seasoning'), ing('食用油', '适量', 'seasoning')],
      steps: ['鸡蛋加少许盐打散，西红柿切块，葱切花。', '热油下蛋液，凝固后快速划散盛出。', '锅内留底油炒西红柿至出汁，加糖和盐调味。', '倒入炒好的鸡蛋翻匀，撒葱花出锅。'],
      tip: '加一点糖能中和西红柿的酸味，汤汁拌饭特别香。'
    },
    {
      id: 'r02', name: '青椒土豆丝', category: '家常菜', time: 15, difficulty: 1,
      tags: ['下饭', '快手', '素食'],
      ingredients: [ing('土豆', '2 个', 'main'), ing('青椒', '1 个', 'main'), ing('蒜', '2 瓣', 'aux'), ing('醋', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning'), ing('食用油', '适量', 'seasoning')],
      steps: ['土豆切细丝，泡水去淀粉后沥干；青椒切丝，蒜切片。', '热油爆香蒜片，下土豆丝大火快炒。', '沿锅边淋醋，加青椒丝和盐炒匀即可。'],
      tip: '土豆丝泡水后更脆，全程大火能锁住水分。'
    },
    {
      id: 'r03', name: '麻婆豆腐', category: '家常菜', time: 25, difficulty: 2,
      tags: ['下饭', '麻辣', '经典'],
      ingredients: [ing('豆腐', '1 盒', 'main'), ing('猪肉', '100g', 'aux'), ing('豆瓣酱', '1 勺', 'seasoning'), ing('葱', '少许', 'aux'), ing('姜', '少许', 'aux'), ing('蒜', '少许', 'aux'), ing('花椒', '适量', 'seasoning'), ing('淀粉', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['豆腐切块，沸水加盐焯烫后捞出。', '肉末炒散，下豆瓣酱、姜蒜末炒出红油。', '加水烧开，放入豆腐小火煮 3 分钟。', '水淀粉勾芡两次，撒花椒粉和葱花。'],
      tip: '豆腐焯水能去豆腥味，勾芡两次才能挂住味道。'
    },
    {
      id: 'r04', name: '红烧肉', category: '家常菜', time: 90, difficulty: 3,
      tags: ['硬菜', '宴客', '经典'],
      ingredients: [ing('猪肉', '500g', 'main'), ing('姜', '4 片', 'aux'), ing('葱', '2 段', 'aux'), ing('八角', '1 个', 'aux'), ing('酱油', '2 勺', 'seasoning'), ing('糖', '2 勺', 'seasoning'), ing('料酒', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['五花肉切块，冷水下锅加姜片料酒焯水后洗净。', '锅内少油炒糖色至枣红，下肉块翻炒上色。', '加姜葱八角、酱油和热水没过肉，小火炖 60 分钟。', '大火收汁至浓稠挂汁即可。'],
      tip: '炒糖色是红烧肉的关键，颜色枣红时立刻下肉，过火会发苦。'
    },
    {
      id: 'r05', name: '宫保鸡丁', category: '家常菜', time: 30, difficulty: 2,
      tags: ['下饭', '宴客', '经典'],
      ingredients: [ing('鸡肉', '300g', 'main'), ing('花生', '80g', 'aux'), ing('干辣椒', '4 个', 'aux'), ing('葱', '1 段', 'aux'), ing('姜', '少许', 'aux'), ing('蒜', '2 瓣', 'aux'), ing('酱油', '1 勺', 'seasoning'), ing('醋', '1 勺', 'seasoning'), ing('糖', '1 勺', 'seasoning'), ing('料酒', '1 勺', 'seasoning'), ing('淀粉', '1 勺', 'seasoning')],
      steps: ['鸡胸肉切丁，加料酒淀粉抓匀腌 10 分钟。', '调碗汁：酱油、醋、糖、淀粉加少许水搅匀。', '热油炸香花生米盛出；爆香干辣椒和姜蒜。', '下鸡丁炒变白，倒入碗汁大火收浓，加花生和葱段翻匀。'],
      tip: '碗汁提前调好，下锅一气呵成，鸡丁才会嫩。'
    },
    {
      id: 'r06', name: '鱼香肉丝', category: '家常菜', time: 30, difficulty: 2,
      tags: ['下饭', '经典'],
      ingredients: [ing('猪肉', '250g', 'main'), ing('木耳', '50g', 'aux'), ing('胡萝卜', '半根', 'aux'), ing('青椒', '1 个', 'aux'), ing('葱', '1 段', 'aux'), ing('姜', '少许', 'aux'), ing('蒜', '3 瓣', 'aux'), ing('豆瓣酱', '1 勺', 'seasoning'), ing('醋', '2 勺', 'seasoning'), ing('糖', '2 勺', 'seasoning'), ing('酱油', '1 勺', 'seasoning'), ing('淀粉', '1 勺', 'seasoning')],
      steps: ['猪肉切丝，加料酒淀粉抓匀；木耳胡萝卜青椒切丝。', '调鱼香汁：醋、糖、酱油、淀粉、水搅匀。', '肉丝滑炒至变白盛出；爆香姜蒜和豆瓣酱。', '下蔬菜丝炒断生，倒回肉丝和鱼香汁，大火收汁撒葱花。'],
      tip: '鱼香味的核心是"葱姜蒜 + 泡椒（豆瓣酱）+ 糖醋"，比例大约 1:1。'
    },
    {
      id: 'r07', name: '蒜蓉西兰花', category: '家常菜', time: 12, difficulty: 1,
      tags: ['快手', '清淡', '素食'],
      ingredients: [ing('西兰花', '1 颗', 'main'), ing('蒜', '4 瓣', 'aux'), ing('盐', '适量', 'seasoning'), ing('蚝油', '1 勺', 'seasoning'), ing('食用油', '适量', 'seasoning')],
      steps: ['西兰花掰小朵，沸水加盐焯 1 分钟捞出过凉水。', '热油爆香一半蒜末，下西兰花翻炒。', '加蚝油、盐和剩余蒜末炒匀即可。'],
      tip: '焯水后过凉水能保持翠绿和脆嫩口感。'
    },
    {
      id: 'r08', name: '手撕包菜', category: '家常菜', time: 15, difficulty: 1,
      tags: ['下饭', '快手', '素食'],
      ingredients: [ing('白菜', '半颗', 'main'), ing('干辣椒', '3 个', 'aux'), ing('蒜', '3 瓣', 'aux'), ing('醋', '1 勺', 'seasoning'), ing('酱油', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['包菜手撕成片洗净沥干；干辣椒剪段，蒜切片。', '热油爆香干辣椒和蒜片，下包菜大火快炒。', '沿锅边淋醋和酱油，加盐炒至断生即可。'],
      tip: '手撕比刀切更易入味，全程大火不要在锅里久留。'
    },
    {
      id: 'r09', name: '番茄鸡蛋汤', category: '汤羹', time: 15, difficulty: 1,
      tags: ['清淡', '快手', '经典'],
      ingredients: [ing('西红柿', '2 个', 'main'), ing('鸡蛋', '2 个', 'main'), ing('葱', '少许', 'aux'), ing('盐', '适量', 'seasoning'), ing('香油', '几滴', 'seasoning')],
      steps: ['西红柿切块炒出汁，加适量清水烧开。', '鸡蛋打散，沿锅边缓缓倒入形成蛋花。', '加盐调味，撒葱花淋香油出锅。'],
      tip: '倒蛋液时关小火、缓慢画圈，蛋花才会漂亮。'
    },
    {
      id: 'r10', name: '紫菜蛋花汤', category: '汤羹', time: 10, difficulty: 1,
      tags: ['快手', '清淡'],
      ingredients: [ing('紫菜', '1 小把', 'main'), ing('鸡蛋', '2 个', 'main'), ing('葱', '少许', 'aux'), ing('盐', '适量', 'seasoning'), ing('香油', '几滴', 'seasoning')],
      steps: ['紫菜撕碎放碗底，加葱花、盐和香油。', '锅中水烧开，淋入打散的蛋液。', '将沸水蛋花冲入碗中即可。'],
      tip: '碗底调味、沸水冲入，是十分钟搞定的懒人汤。'
    },
    {
      id: 'r11', name: '冬瓜排骨汤', category: '汤羹', time: 75, difficulty: 2,
      tags: ['清淡', '养生', '宴客'],
      ingredients: [ing('猪肉', '400g', 'main'), ing('冬瓜', '400g', 'main'), ing('姜', '3 片', 'aux'), ing('料酒', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['排骨冷水下锅加姜片料酒焯水，撇净浮沫后捞出。', '排骨加姜片和热水，小火炖 50 分钟。', '下冬瓜块继续炖 15 分钟，加盐调味。'],
      tip: '焯水要用冷水，血水才能充分逼出，汤色才清亮。'
    },
    {
      id: 'r12', name: '香菇鸡肉粥', category: '主食', time: 45, difficulty: 1,
      tags: ['清淡', '养生', '早餐'],
      ingredients: [ing('米饭', '1 碗', 'main'), ing('鸡肉', '150g', 'main'), ing('香菇', '4 朵', 'aux'), ing('姜', '少许', 'aux'), ing('葱', '少许', 'aux'), ing('盐', '适量', 'seasoning')],
      steps: ['鸡肉切丝加盐腌 10 分钟；香菇切片。', '米饭加水煮开，转小火熬 20 分钟至黏稠。', '下香菇和鸡丝煮 5 分钟，加盐撒葱花。'],
      tip: '用隔夜饭煮粥更容易开花，米粒很快软烂。'
    },
    {
      id: 'r13', name: '蛋炒饭', category: '主食', time: 12, difficulty: 1,
      tags: ['快手', '经典'],
      ingredients: [ing('米饭', '1 碗', 'main'), ing('鸡蛋', '2 个', 'main'), ing('葱', '1 根', 'aux'), ing('盐', '适量', 'seasoning'), ing('酱油', '半勺', 'seasoning'), ing('食用油', '适量', 'seasoning')],
      steps: ['隔夜饭用手抓散；鸡蛋打散，葱切花。', '热油炒蛋液至凝固盛出。', '下米饭大火翻炒至粒粒分明，倒回鸡蛋。', '加盐和少许酱油炒匀，撒葱花出锅。'],
      tip: '隔夜饭水分少，是炒饭粒粒分明的关键。'
    },
    {
      id: 'r14', name: '葱油拌面', category: '主食', time: 20, difficulty: 1,
      tags: ['快手', '经典', '素食'],
      ingredients: [ing('面条', '200g', 'main'), ing('葱', '1 把', 'main'), ing('酱油', '2 勺', 'seasoning'), ing('糖', '1 勺', 'seasoning'), ing('食用油', '适量', 'seasoning')],
      steps: ['葱切段，冷油下锅小火炸至金黄酥脆，捞出葱段。', '葱油中加酱油和糖，小火煮开成葱油汁。', '面条煮熟过凉水，拌入葱油汁和葱酥。'],
      tip: '炸葱一定要小火慢炸，葱段金黄时立即捞出，余温会继续上色。'
    },
    {
      id: 'r15', name: '家常炸酱面', category: '主食', time: 30, difficulty: 2,
      tags: ['下饭', '经典'],
      ingredients: [ing('面条', '200g', 'main'), ing('猪肉', '150g', 'main'), ing('黄瓜', '1 根', 'aux'), ing('豆瓣酱', '2 勺', 'seasoning'), ing('葱', '少许', 'aux'), ing('姜', '少许', 'aux'), ing('酱油', '1 勺', 'seasoning')],
      steps: ['肉末煸炒至出油，下葱姜末和豆瓣酱小火炒出酱香。', '加少许水和酱油，熬成浓稠肉酱。', '面条煮熟过凉水，拌入肉酱和黄瓜丝。'],
      tip: '酱要小火慢熬，火大容易糊锅发苦。'
    },
    {
      id: 'r16', name: '凉拌黄瓜', category: '凉菜', time: 10, difficulty: 1,
      tags: ['快手', '清淡', '素食'],
      ingredients: [ing('黄瓜', '2 根', 'main'), ing('蒜', '3 瓣', 'aux'), ing('醋', '2 勺', 'seasoning'), ing('酱油', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning'), ing('香油', '几滴', 'seasoning')],
      steps: ['黄瓜拍裂切段，加盐腌 5 分钟后倒掉水分。', '蒜切末，加醋、酱油、香油调成料汁。', '料汁倒入黄瓜拌匀，冷藏后更爽脆。'],
      tip: '用刀拍裂比切片更入味，断面粗糙容易挂住料汁。'
    },
    {
      id: 'r17', name: '凉拌木耳', category: '凉菜', time: 15, difficulty: 1,
      tags: ['快手', '清淡', '素食'],
      ingredients: [ing('木耳', '100g', 'main'), ing('黄瓜', '半根', 'aux'), ing('蒜', '3 瓣', 'aux'), ing('醋', '2 勺', 'seasoning'), ing('酱油', '1 勺', 'seasoning'), ing('香油', '几滴', 'seasoning')],
      steps: ['木耳提前泡发，沸水焯 2 分钟后过凉水。', '黄瓜切丝，蒜切末，与木耳拌匀。', '加醋、酱油、香油调味即可。'],
      tip: '木耳一定要现泡现吃，泡发过夜容易滋生细菌。'
    },
    {
      id: 'r18', name: '韭菜炒鸡蛋', category: '家常菜', time: 12, difficulty: 1,
      tags: ['下饭', '快手', '素食'],
      ingredients: [ing('韭菜', '1 把', 'main'), ing('鸡蛋', '3 个', 'main'), ing('盐', '适量', 'seasoning'), ing('食用油', '适量', 'seasoning')],
      steps: ['韭菜切段；鸡蛋加盐打散。', '热油炒蛋至凝固盛出。', '下韭菜大火快炒 30 秒，倒回鸡蛋炒匀即出锅。'],
      tip: '韭菜久炒会出水变老，断生就立刻出锅。'
    },
    {
      id: 'r19', name: '土豆炖牛肉', category: '家常菜', time: 80, difficulty: 2,
      tags: ['硬菜', '宴客', '下饭'],
      ingredients: [ing('牛肉', '500g', 'main'), ing('土豆', '2 个', 'main'), ing('胡萝卜', '1 根', 'aux'), ing('洋葱', '半个', 'aux'), ing('姜', '3 片', 'aux'), ing('八角', '1 个', 'aux'), ing('酱油', '2 勺', 'seasoning'), ing('料酒', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['牛肉切块焯水去血沫；土豆胡萝卜切滚刀块。', '爆香姜片洋葱八角，下牛肉翻炒上色。', '加酱油料酒和热水，小火炖 50 分钟。', '下土豆胡萝卜再炖 20 分钟，加盐收汁。'],
      tip: '牛肉要小火慢炖，急火不容易软烂。'
    },
    {
      id: 'r20', name: '红烧茄子', category: '家常菜', time: 25, difficulty: 2,
      tags: ['下饭', '素食'],
      ingredients: [ing('茄子', '2 根', 'main'), ing('蒜', '4 瓣', 'aux'), ing('葱', '1 根', 'aux'), ing('酱油', '2 勺', 'seasoning'), ing('糖', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning'), ing('食用油', '适量', 'seasoning')],
      steps: ['茄子切滚刀块，撒盐腌 10 分钟挤干水分。', '多油下锅煎茄子至表面微焦盛出。', '爆香蒜葱，加酱油糖和少许水烧开。', '倒回茄子烧 2 分钟收汁即可。'],
      tip: '茄子先腌后煎能少吸油，口感也不会发苦。'
    },
    {
      id: 'r21', name: '干煸豆角', category: '家常菜', time: 25, difficulty: 2,
      tags: ['下饭', '麻辣'],
      ingredients: [ing('豆角', '400g', 'main'), ing('猪肉', '80g', 'aux'), ing('干辣椒', '4 个', 'aux'), ing('蒜', '3 瓣', 'aux'), ing('酱油', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['豆角掰段，油炸或干煎至表皮起皱。', '肉末炒散，爆香干辣椒和蒜末。', '下豆角煸炒，加酱油和盐炒匀。'],
      tip: '豆角一定要彻底熟透，生食可能引起中毒。'
    },
    {
      id: 'r22', name: '香菇滑鸡', category: '家常菜', time: 25, difficulty: 2,
      tags: ['下饭', '宴客'],
      ingredients: [ing('鸡肉', '300g', 'main'), ing('香菇', '6 朵', 'main'), ing('姜', '少许', 'aux'), ing('蒜', '2 瓣', 'aux'), ing('蚝油', '1 勺', 'seasoning'), ing('酱油', '1 勺', 'seasoning'), ing('淀粉', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['鸡块加蚝油酱油淀粉抓匀腌 15 分钟；香菇切片。', '热油爆香姜蒜，下香菇炒香。', '倒入鸡块翻炒至变色，加少许水焖 5 分钟收汁。'],
      tip: '腌鸡时加淀粉锁水，炒出来又滑又嫩。'
    },
    {
      id: 'r23', name: '清蒸鱼', category: '家常菜', time: 20, difficulty: 2,
      tags: ['清淡', '宴客', '经典'],
      ingredients: [ing('鱼', '1 条', 'main'), ing('姜', '5 片', 'aux'), ing('葱', '2 根', 'aux'), ing('酱油', '2 勺', 'seasoning'), ing('料酒', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning'), ing('香油', '几滴', 'seasoning')],
      steps: ['鱼处理干净，两面划刀，抹盐和料酒腌 10 分钟。', '鱼身铺姜片葱段，水开后上锅蒸 8-10 分钟。', '倒掉盘中腥水，去掉葱姜，铺新葱丝。', '淋蒸鱼豉油，浇一勺热油激香。'],
      tip: '蒸的时间按鱼大小调整，一斤左右的鱼 8 分钟刚好。'
    },
    {
      id: 'r24', name: '油焖大虾', category: '家常菜', time: 20, difficulty: 2,
      tags: ['宴客', '经典'],
      ingredients: [ing('虾', '400g', 'main'), ing('葱', '2 根', 'aux'), ing('姜', '3 片', 'aux'), ing('蒜', '3 瓣', 'aux'), ing('酱油', '2 勺', 'seasoning'), ing('糖', '1 勺', 'seasoning'), ing('料酒', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['虾剪去虾须虾线，洗净沥干。', '热油下虾煎至两面变红盛出。', '爆香葱姜蒜，加酱油糖料酒和少许水烧开。', '倒回虾焖 3 分钟，大火收汁挂汁。'],
      tip: '煎虾时不要太频繁翻动，虾壳煎香才出味。'
    },
    {
      id: 'r25', name: '南瓜小米粥', category: '主食', time: 35, difficulty: 1,
      tags: ['清淡', '养生', '早餐'],
      ingredients: [ing('南瓜', '300g', 'main'), ing('米饭', '半碗', 'main'), ing('盐', '少许', 'seasoning')],
      steps: ['南瓜去皮切小块。', '米饭加水煮开，下南瓜块。', '小火熬 25 分钟至南瓜软烂化开即可。'],
      tip: '南瓜自带甜味，不需要额外加糖。'
    },
    {
      id: 'r26', name: '西红柿牛肉面', category: '主食', time: 40, difficulty: 2,
      tags: ['经典', '下饭'],
      ingredients: [ing('西红柿', '2 个', 'main'), ing('牛肉', '200g', 'main'), ing('面条', '200g', 'main'), ing('葱', '少许', 'aux'), ing('姜', '2 片', 'aux'), ing('酱油', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['牛肉切片加酱油腌 10 分钟；西红柿切块炒出汁。', '牛肉下锅炒至变色，加姜片和热水煮成汤底。', '另起锅下面条煮熟，捞入汤中，加盐撒葱花。'],
      tip: '汤底多煮一会儿，西红柿的味道才能融入汤里。'
    },
    {
      id: 'r27', name: '青椒炒肉', category: '家常菜', time: 15, difficulty: 1,
      tags: ['下饭', '快手'],
      ingredients: [ing('青椒', '3 个', 'main'), ing('猪肉', '200g', 'main'), ing('葱', '少许', 'aux'), ing('姜', '少许', 'aux'), ing('酱油', '1 勺', 'seasoning'), ing('淀粉', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['猪肉切片加酱油淀粉抓匀；青椒切块。', '热油下肉片滑炒至变色盛出。', '爆香葱姜，下青椒炒至断生，倒回肉片加盐炒匀。'],
      tip: '肉片腌过再炒，口感滑嫩不柴。'
    },
    {
      id: 'r28', name: '家常豆腐', category: '家常菜', time: 25, difficulty: 2,
      tags: ['下饭', '素食'],
      ingredients: [ing('豆腐', '1 盒', 'main'), ing('猪肉', '100g', 'aux'), ing('青椒', '1 个', 'aux'), ing('豆瓣酱', '1 勺', 'seasoning'), ing('葱', '少许', 'aux'), ing('姜', '少许', 'aux'), ing('蒜', '2 瓣', 'aux'), ing('酱油', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['豆腐切三角块，煎至两面金黄。', '肉末炒散，下豆瓣酱和姜蒜炒出红油。', '加少许水烧开，放入豆腐和青椒烧 3 分钟。', '加酱油盐调味，撒葱花出锅。'],
      tip: '豆腐先煎后烧，外皮吸汁内里嫩滑。'
    },
    {
      id: 'r29', name: '玉米排骨汤', category: '汤羹', time: 70, difficulty: 2,
      tags: ['清淡', '养生', '宴客'],
      ingredients: [ing('猪肉', '400g', 'main'), ing('玉米', '2 根', 'main'), ing('胡萝卜', '1 根', 'aux'), ing('姜', '3 片', 'aux'), ing('盐', '适量', 'seasoning')],
      steps: ['排骨焯水去沫；玉米切段，胡萝卜切块。', '排骨加姜片和热水，小火炖 45 分钟。', '下玉米胡萝卜再炖 20 分钟，加盐调味。'],
      tip: '玉米后放能保持清甜，炖太久会烂在汤里。'
    },
    {
      id: 'r30', name: '蒜蓉粉丝蒸虾', category: '家常菜', time: 25, difficulty: 2,
      tags: ['宴客', '经典'],
      ingredients: [ing('虾', '400g', 'main'), ing('粉丝', '1 把', 'main'), ing('蒜', '6 瓣', 'aux'), ing('葱', '1 根', 'aux'), ing('酱油', '1 勺', 'seasoning'), ing('蚝油', '1 勺', 'seasoning'), ing('盐', '适量', 'seasoning')],
      steps: ['粉丝温水泡软铺盘底；虾开背去虾线摆在粉丝上。', '蒜末炒香，加酱油蚝油和盐调成蒜蓉汁。', '蒜蓉汁铺在虾上，水开后蒸 6 分钟。', '撒葱花，浇一勺热油激香。'],
      tip: '虾开背不仅入味，蒸出来造型也好看。'
    }
  ];

  // 展平所有食材名称，用于校验
  var ALL_INGREDIENTS = [];
  Object.keys(INGREDIENT_LIBRARY).forEach(function (cat) {
    ALL_INGREDIENTS = ALL_INGREDIENTS.concat(INGREDIENT_LIBRARY[cat]);
  });

  // 启动时做一次数据一致性校验
  var unknown = [];
  RECIPES.forEach(function (r) {
    r.ingredients.forEach(function (i) {
      if (ALL_INGREDIENTS.indexOf(i.name) === -1 && unknown.indexOf(i.name) === -1) unknown.push(i.name);
    });
  });
  if (unknown.length) console.warn('[RecipeData] 未在食材库中的食材:', unknown.join(', '));

  global.RecipeData = {
    RECIPES: RECIPES,
    INGREDIENT_LIBRARY: INGREDIENT_LIBRARY,
    ROLE_WEIGHT: ROLE_WEIGHT,
    ROLE_LABEL: ROLE_LABEL,
    ALL_INGREDIENTS: ALL_INGREDIENTS,
    getById: function (id) {
      for (var i = 0; i < RECIPES.length; i++) if (RECIPES[i].id === id) return RECIPES[i];
      return null;
    }
  };
})(window);
