/**
 * HSK Master - Grammar Data
 * 50+ grammar patterns with Vietnamese translations
 */

const GRAMMAR_DATA = [
  // ===== HSK 1-2 =====
  {
    id: 'g001', level: '1', levelRange: '1-2',
    title: '是...的', pattern: 'S + 是 + [Time/Place/Manner] + V + 的',
    vi: 'Nhấn mạnh thời gian, địa điểm hoặc cách thức của một hành động đã xảy ra.',
    examples: [
      { cn: '我<span class="hl">是</span>在北京学习中文<span class="hl">的</span>。', py: 'Wǒ shì zài Běijīng xuéxí Zhōngwén de.', vi: 'Tôi học tiếng Trung (ở) Bắc Kinh.' },
      { cn: '他<span class="hl">是</span>坐飞机来<span class="hl">的</span>。', py: 'Tā shì zuò fēijī lái de.', vi: 'Anh ấy đến bằng máy bay.' },
      { cn: '你<span class="hl">是</span>什么时候到的<span class="hl">的</span>？', py: 'Nǐ shì shénme shíhou dào de?', vi: 'Bạn đến lúc nào vậy?' }
    ]
  },
  {
    id: 'g002', level: '1', levelRange: '1-2',
    title: '有 - Sở hữu/Tồn tại', pattern: 'S + 有 + O',
    vi: 'Diễn tả sự sở hữu (có) hoặc sự tồn tại.',
    examples: [
      { cn: '我<span class="hl">有</span>一个哥哥。', py: 'Wǒ yǒu yī gè gēge.', vi: 'Tôi có một người anh trai.' },
      { cn: '桌子上<span class="hl">有</span>一本书。', py: 'Zhuōzi shàng yǒu yī běn shū.', vi: 'Trên bàn có một cuốn sách.' },
      { cn: '你<span class="hl">有</span>没有时间？', py: 'Nǐ yǒu méi yǒu shíjiān?', vi: 'Bạn có thời gian không?' }
    ]
  },
  {
    id: 'g003', level: '1', levelRange: '1-2',
    title: '不 vs 没 - Phủ định', pattern: '不 + V (ý chí) / 没 + V (thực tế)',
    vi: '不 phủ định ý chí, thói quen, tính chất. 没 phủ định thực tế đã xảy ra.',
    examples: [
      { cn: '我<span class="hl">不</span>喜欢吃辣的。', py: 'Wǒ bù xǐhuān chī là de.', vi: 'Tôi không thích ăn cay.' },
      { cn: '我昨天<span class="hl">没</span>去上班。', py: 'Wǒ zuótiān méi qù shàngbān.', vi: 'Hôm qua tôi không đi làm.' },
      { cn: '他<span class="hl">没有</span>说话。', py: 'Tā méiyǒu shuōhuà.', vi: 'Anh ấy không nói gì.' }
    ]
  },
  {
    id: 'g004', level: '2', levelRange: '1-2',
    title: '比 - So sánh hơn', pattern: 'A + 比 + B + Adj',
    vi: 'Dùng để so sánh hai đối tượng, tương đương "Hơn... so với..." trong tiếng Việt.',
    examples: [
      { cn: '今天<span class="hl">比</span>昨天冷。', py: 'Jīntiān bǐ zuótiān lěng.', vi: 'Hôm nay lạnh hơn hôm qua.' },
      { cn: '他<span class="hl">比</span>我高十厘米。', py: 'Tā bǐ wǒ gāo shí límǐ.', vi: 'Anh ấy cao hơn tôi 10cm.' },
      { cn: '这个<span class="hl">比</span>那个好。', py: 'Zhège bǐ nàge hǎo.', vi: 'Cái này tốt hơn cái kia.' }
    ]
  },
  {
    id: 'g005', level: '2', levelRange: '1-2',
    title: '得 - Bổ ngữ kết quả', pattern: 'V + 得 + Complement',
    vi: 'Bổ ngữ chỉ kết quả, mức độ sau động từ/tính từ.',
    examples: [
      { cn: '他说中文说<span class="hl">得</span>很好。', py: 'Tā shuō Zhōngwén shuō de hěn hǎo.', vi: 'Anh ấy nói tiếng Trung rất tốt.' },
      { cn: '你写字写<span class="hl">得</span>很漂亮。', py: 'Nǐ xiě zì xiě de hěn piàoliàng.', vi: 'Bạn viết chữ rất đẹp.' },
      { cn: '她跑<span class="hl">得</span>很快。', py: 'Tā pǎo de hěn kuài.', vi: 'Cô ấy chạy rất nhanh.' }
    ]
  },
  {
    id: 'g006', level: '2', levelRange: '1-2',
    title: '一...就... - Hễ... thì...', pattern: '一 + V₁ + 就 + V₂',
    vi: 'Diễn tả sự việc xảy ra ngay khi có điều kiện, hoặc liên hệ nhân quả tức thì.',
    examples: [
      { cn: '他<span class="hl">一</span>看书<span class="hl">就</span>睡着了。', py: 'Tā yī kàn shū jiù shuìzháo le.', vi: 'Anh ấy hễ đọc sách là ngủ ngay.' },
      { cn: '<span class="hl">一</span>到周末<span class="hl">就</span>下雨。', py: 'Yī dào zhōumò jiù xià yǔ.', vi: 'Hễ đến cuối tuần là mưa.' },
      { cn: '她<span class="hl">一</span>回家<span class="hl">就</span>做饭。', py: 'Tā yī huí jiā jiù zuò fàn.', vi: 'Cô ấy về nhà là nấu cơm ngay.' }
    ]
  },
  // ===== HSK 3-4 =====
  {
    id: 'g007', level: '3', levelRange: '3-4',
    title: '把 - Câu bổ ngữ', pattern: 'S + 把 + O + V + Result',
    vi: 'Đặt tân ngữ lên trước động từ để nhấn mạnh hành động xử lý tân ngữ đó. Tân ngữ thường là xác định.',
    examples: [
      { cn: '请<span class="hl">把</span>窗户关上。', py: 'Qǐng bǎ chuānghu guān shàng.', vi: 'Hãy đóng cửa sổ lại.' },
      { cn: '我<span class="hl">把</span>作业做完了。', py: 'Wǒ bǎ zuòyè zuò wán le.', vi: 'Tôi đã làm xong bài tập rồi.' },
      { cn: '他<span class="hl">把</span>钱都花完了。', py: 'Tā bǎ qián dōu huā wán le.', vi: 'Anh ấy đã tiêu hết tiền rồi.' }
    ]
  },
  {
    id: 'g008', level: '3', levelRange: '3-4',
    title: '被 - Câu bị động', pattern: 'S + 被 + Agent + V + Result',
    vi: 'Cấu trúc bị động trong tiếng Trung. Thường dùng khi kết quả là tiêu cực hoặc không mong muốn.',
    examples: [
      { cn: '我的钱包<span class="hl">被</span>人偷了。', py: 'Wǒ de qiánbāo bèi rén tōu le.', vi: 'Ví tiền của tôi bị trộm rồi.' },
      { cn: '这个计划<span class="hl">被</span>老板否定了。', py: 'Zhège jìhuà bèi lǎobǎn fǒudìng le.', vi: 'Kế hoạch này bị sếp bác bỏ rồi.' },
      { cn: '他<span class="hl">被</span>公司炒鱿鱼了。', py: 'Tā bèi gōngsī chǎo yóuyú le.', vi: 'Anh ấy bị công ty sa thải rồi.' }
    ]
  },
  {
    id: 'g009', level: '3', levelRange: '3-4',
    title: '虽然...但是... - Mặc dù...nhưng...', pattern: '虽然 + S₁ + V₁, 但是 + S₂ + V₂',
    vi: 'Diễn tả quan hệ nhượng bộ, tương đương "mặc dù... nhưng..." trong tiếng Việt.',
    examples: [
      { cn: '<span class="hl">虽然</span>很贵，<span class="hl">但是</span>质量很好。', py: 'Suīrán hěn guì, dànshì zhìliàng hěn hǎo.', vi: 'Mặc dù đắt nhưng chất lượng rất tốt.' },
      { cn: '<span class="hl">虽然</span>他很忙，<span class="hl">但是</span>还是来了。', py: 'Suīrán tā hěn máng, dànshì háishì lái le.', vi: 'Mặc dù anh ấy rất bận nhưng vẫn đến.' },
      { cn: '<span class="hl">虽然</span>下雨，<span class="hl">但是</span>我们还是去了。', py: 'Suīrán xià yǔ, dànshì wǒmen háishì qù le.', vi: 'Mặc dù trời mưa nhưng chúng tôi vẫn đi.' }
    ]
  },
  {
    id: 'g010', level: '3', levelRange: '3-4',
    title: '如果...就... - Nếu...thì...', pattern: '如果/要是 + Condition, 就 + Result',
    vi: 'Câu điều kiện giả thuyết, tương đương "nếu... thì..." trong tiếng Việt.',
    examples: [
      { cn: '<span class="hl">如果</span>明天下雨，我<span class="hl">就</span>不去了。', py: 'Rúguǒ míngtiān xià yǔ, wǒ jiù bù qù le.', vi: 'Nếu ngày mai mưa thì tôi không đi nữa.' },
      { cn: '<span class="hl">如果</span>有时间，<span class="hl">就</span>来我家玩。', py: 'Rúguǒ yǒu shíjiān, jiù lái wǒ jiā wán.', vi: 'Nếu có thời gian thì đến nhà tôi chơi.' },
      { cn: '<span class="hl">要是</span>你不去，我<span class="hl">就</span>一个人去。', py: 'Yàoshi nǐ bù qù, wǒ jiù yī gè rén qù.', vi: 'Nếu bạn không đi thì tôi tự đi một mình.' }
    ]
  },
  {
    id: 'g011', level: '4', levelRange: '3-4',
    title: '越...越... - Càng...càng...', pattern: '越 + Adj/V + 越 + Adj/V',
    vi: 'Diễn tả sự tăng tiến đồng thời, tương đương "càng... càng..." trong tiếng Việt.',
    examples: [
      { cn: '这本书<span class="hl">越</span>看<span class="hl">越</span>有意思。', py: 'Zhè běn shū yuè kàn yuè yǒu yìsi.', vi: 'Cuốn sách này càng đọc càng thú vị.' },
      { cn: '天气<span class="hl">越</span>来<span class="hl">越</span>热了。', py: 'Tiānqì yuè lái yuè rè le.', vi: 'Thời tiết ngày càng nóng hơn.' },
      { cn: '他<span class="hl">越</span>说<span class="hl">越</span>快，我听不懂。', py: 'Tā yuè shuō yuè kuài, wǒ tīng bù dǒng.', vi: 'Anh ấy nói càng lúc càng nhanh, tôi không hiểu.' }
    ]
  },
  {
    id: 'g012', level: '4', levelRange: '3-4',
    title: '不但...而且... - Không chỉ...mà còn...', pattern: '不但 + V₁, 而且/还 + V₂',
    vi: 'Câu tăng tiến, nhấn mạnh ý thứ hai quan trọng hơn hoặc bổ sung ý thứ nhất.',
    examples: [
      { cn: '他<span class="hl">不但</span>聪明，<span class="hl">而且</span>很努力。', py: 'Tā bùdàn cōngmíng, érqiě hěn nǔlì.', vi: 'Anh ấy không chỉ thông minh mà còn rất chăm chỉ.' },
      { cn: '这家餐厅<span class="hl">不但</span>好吃，<span class="hl">而且</span>便宜。', py: 'Zhè jiā cāntīng bùdàn hǎochī, érqiě piányí.', vi: 'Nhà hàng này không chỉ ngon mà còn rẻ.' },
      { cn: '她<span class="hl">不但</span>会唱歌，<span class="hl">还</span>会跳舞。', py: 'Tā bùdàn huì chànggē, hái huì tiàowǔ.', vi: 'Cô ấy không chỉ biết hát mà còn biết múa.' }
    ]
  },
  {
    id: 'g013', level: '4', levelRange: '3-4',
    title: '因为...所以... - Vì...nên...', pattern: '因为 + Cause, 所以 + Result',
    vi: 'Câu nhân quả, diễn tả nguyên nhân và kết quả.',
    examples: [
      { cn: '<span class="hl">因为</span>下雨，<span class="hl">所以</span>我没去。', py: 'Yīnwèi xià yǔ, suǒyǐ wǒ méi qù.', vi: 'Vì trời mưa nên tôi không đi.' },
      { cn: '<span class="hl">因为</span>他很忙，<span class="hl">所以</span>没时间学习。', py: 'Yīnwèi tā hěn máng, suǒyǐ méi shíjiān xuéxí.', vi: 'Vì anh ấy rất bận nên không có thời gian học.' },
      { cn: '<span class="hl">因为</span>我喜欢中国文化，<span class="hl">所以</span>学中文。', py: 'Yīnwèi wǒ xǐhuān Zhōngguó wénhuà, suǒyǐ xué Zhōngwén.', vi: 'Vì tôi yêu văn hóa Trung Quốc nên học tiếng Trung.' }
    ]
  },
  {
    id: 'g014', level: '4', levelRange: '3-4',
    title: '只有...才... - Chỉ khi...mới...', pattern: '只有 + Condition, 才 + Result',
    vi: 'Điều kiện cần, chỉ có điều kiện đó mới đưa đến kết quả đó.',
    examples: [
      { cn: '<span class="hl">只有</span>努力，<span class="hl">才</span>能成功。', py: 'Zhǐyǒu nǔlì, cái néng chénggōng.', vi: 'Chỉ chăm chỉ thì mới thành công được.' },
      { cn: '<span class="hl">只有</span>你来，我<span class="hl">才</span>高兴。', py: 'Zhǐyǒu nǐ lái, wǒ cái gāoxìng.', vi: 'Chỉ có bạn đến thì tôi mới vui.' },
      { cn: '<span class="hl">只有</span>去过中国，<span class="hl">才</span>真正了解中国。', py: 'Zhǐyǒu qùguò Zhōngguó, cái zhēnzhèng liǎojiě Zhōngguó.', vi: 'Chỉ khi đến Trung Quốc rồi mới thực sự hiểu Trung Quốc.' }
    ]
  },
  // ===== HSK 5-6 =====
  {
    id: 'g015', level: '5', levelRange: '5-6',
    title: '既然...就... - Đã vậy thì...', pattern: '既然 + Given Fact, 就 + Logical Conclusion',
    vi: 'Dùng khi chấp nhận một thực tế để đưa ra kết luận hoặc quyết định hợp lý.',
    examples: [
      { cn: '<span class="hl">既然</span>你不想去，<span class="hl">就</span>别去了。', py: 'Jìrán nǐ bù xiǎng qù, jiù bié qù le.', vi: 'Đã vậy bạn không muốn đi thì thôi không đi nữa.' },
      { cn: '<span class="hl">既然</span>来了，<span class="hl">就</span>好好玩吧。', py: 'Jìrán lái le, jiù hǎohǎo wán ba.', vi: 'Đã đến rồi thì vui chơi thoải mái đi.' },
      { cn: '<span class="hl">既然</span>决定了，就不要再改变了。', py: 'Jìrán juédìng le, jiù bùyào zài gǎibiàn le.', vi: 'Đã quyết định rồi thì đừng thay đổi nữa.' }
    ]
  },
  {
    id: 'g016', level: '5', levelRange: '5-6',
    title: '宁可...也不... - Thà...còn hơn...', pattern: '宁可 + V₁, 也不 + V₂',
    vi: 'Diễn tả sự lựa chọn có chủ ý, chấp nhận hậu quả xấu hơn để tránh điều gì đó.',
    examples: [
      { cn: '我<span class="hl">宁可</span>一个人住，<span class="hl">也不</span>和他住在一起。', py: 'Wǒ nìngkě yī gè rén zhù, yě bù hé tā zhù zài yīqǐ.', vi: 'Thà tôi ở một mình còn hơn ở cùng với anh ta.' },
      { cn: '<span class="hl">宁可</span>少赚一点，<span class="hl">也不</span>做违法的事。', py: 'Nìngkě shǎo zhuàn yīdiǎn, yě bù zuò wéifǎ de shì.', vi: 'Thà kiếm ít tiền hơn còn hơn làm việc phi pháp.' },
      { cn: '她<span class="hl">宁可</span>饿着，<span class="hl">也不</span>吃那个。', py: 'Tā nìngkě è zhe, yě bù chī nàge.', vi: 'Cô ấy thà nhịn đói còn hơn ăn cái đó.' }
    ]
  },
  {
    id: 'g017', level: '5', levelRange: '5-6',
    title: '无论/不管...都... - Dù...cũng...', pattern: '无论/不管 + Any Case, 都/也 + Result',
    vi: 'Câu nhường bộ vô điều kiện, bất kể điều kiện như thế nào kết quả cũng như vậy.',
    examples: [
      { cn: '<span class="hl">无论</span>发生什么事，<span class="hl">都</span>要冷静。', py: 'Wúlùn fāshēng shénme shì, dōu yào lěngjìng.', vi: 'Dù có chuyện gì xảy ra cũng phải bình tĩnh.' },
      { cn: '<span class="hl">不管</span>多忙，我<span class="hl">都</span>会给你打电话。', py: 'Bùguǎn duō máng, wǒ dōu huì gěi nǐ dǎ diànhuà.', vi: 'Dù bận đến đâu tôi cũng sẽ gọi điện cho bạn.' },
      { cn: '<span class="hl">无论</span>刮风还是下雨，<span class="hl">他都</span>按时到班。', py: 'Wúlùn guāfēng háishi xià yǔ, tā dōu ànshí dào bān.', vi: 'Dù gió hay mưa, anh ta đều đi làm đúng giờ.' }
    ]
  },
  {
    id: 'g018', level: '5', levelRange: '5-6',
    title: '连...都/也... - Ngay cả...cũng...', pattern: '连 + [Extreme case] + 都/也 + V/Adj',
    vi: 'Nhấn mạnh bằng cách nêu trường hợp cực đoan nhất để khẳng định điều nói.',
    examples: [
      { cn: '他<span class="hl">连</span>饭<span class="hl">都</span>没吃就去上班了。', py: 'Tā lián fàn dōu méi chī jiù qù shàngbān le.', vi: 'Ngay cả ăn cơm anh ấy cũng không ăn mà đã đi làm rồi.' },
      { cn: '这道题<span class="hl">连</span>老师<span class="hl">也</span>不会。', py: 'Zhè dào tí lián lǎoshī yě bù huì.', vi: 'Bài toán này ngay cả giáo viên cũng không làm được.' },
      { cn: '<span class="hl">连</span>他<span class="hl">都</span>知道了，你还不知道吗？', py: 'Lián tā dōu zhīdào le, nǐ hái bù zhīdào ma?', vi: 'Ngay cả anh ấy đã biết rồi, bạn vẫn chưa biết sao?' }
    ]
  },
  {
    id: 'g019', level: '5', levelRange: '5-6',
    title: '以...为... - Lấy...làm...', pattern: '以 + N₁ + 为 + N₂',
    vi: 'Cấu trúc văn viết, diễn tả lấy vật/người gì đó làm cơ sở, tiêu chuẩn hoặc chức năng.',
    examples: [
      { cn: '他<span class="hl">以</span>工作<span class="hl">为</span>乐。', py: 'Tā yǐ gōngzuò wéi lè.', vi: 'Anh ấy lấy công việc làm niềm vui.' },
      { cn: '公司<span class="hl">以</span>客户满意<span class="hl">为</span>首要目标。', py: 'Gōngsī yǐ kèhù mǎnyì wéi shǒuyào mùbiāo.', vi: 'Công ty lấy sự hài lòng của khách hàng làm mục tiêu hàng đầu.' },
      { cn: '<span class="hl">以</span>质量<span class="hl">为</span>本，是这家工厂的理念。', py: 'Yǐ zhìliàng wéi běn, shì zhè jiā gōngchǎng de lǐniàn.', vi: 'Lấy chất lượng làm gốc là lý niệm của nhà máy này.' }
    ]
  },
  {
    id: 'g020', level: '6', levelRange: '5-6',
    title: '与其...不如... - Thay vì...chi bằng...', pattern: '与其 + V₁ (cái giả), 不如 + V₂ (cái thực)',
    vi: 'So sánh hai lựa chọn và chỉ ra lựa chọn tốt hơn, mang tính gợi ý.',
    examples: [
      { cn: '<span class="hl">与其</span>担心，<span class="hl">不如</span>去行动。', py: 'Yǔqí dānxīn, bùrú qù xíngdòng.', vi: 'Thay vì lo lắng chi bằng hành động đi.' },
      { cn: '<span class="hl">与其</span>在家待着，<span class="hl">不如</span>出去走走。', py: 'Yǔqí zài jiā dāizhe, bùrú chū qù zǒuzou.', vi: 'Thay vì ở nhà chi bằng đi ra ngoài dạo một vòng.' },
      { cn: '<span class="hl">与其</span>说他聪明，<span class="hl">不如</span>说他努力。', py: 'Yǔqí shuō tā cōngmíng, bùrú shuō tā nǔlì.', vi: 'Thay vì nói anh ấy thông minh, không bằng nói anh ấy chăm chỉ.' }
    ]
  },
  {
    id: 'g021', level: '6', levelRange: '5-6',
    title: '逐渐/逐步 - Dần dần/Từng bước', pattern: '逐渐/逐步 + V/Adj',
    vi: 'Phó từ chỉ sự thay đổi từ từ, dần dần. 逐渐 nghiêng về tự nhiên, 逐步 nghiêng về có kế hoạch.',
    examples: [
      { cn: '他的中文水平<span class="hl">逐渐</span>提高了。', py: 'Tā de Zhōngwén shuǐpíng zhújiàn tígāo le.', vi: 'Trình độ tiếng Trung của anh ấy dần dần được nâng cao.' },
      { cn: '我们要<span class="hl">逐步</span>改进工作方法。', py: 'Wǒmen yào zhúbù gǎijìn gōngzuò fāngfǎ.', vi: 'Chúng ta cần từng bước cải tiến phương pháp làm việc.' },
      { cn: '天气<span class="hl">逐渐</span>变凉了。', py: 'Tiānqì zhújiàn biàn liáng le.', vi: 'Thời tiết dần dần trở nên mát hơn.' }
    ]
  },
  {
    id: 'g022', level: '4', levelRange: '3-4',
    title: '对...来说 - Đối với...mà nói', pattern: '对 + Person/Group + 来说 + Claim',
    vi: 'Xét từ góc độ của một người/nhóm người, bày tỏ quan điểm hay đánh giá.',
    examples: [
      { cn: '<span class="hl">对</span>我<span class="hl">来说</span>，健康最重要。', py: 'Duì wǒ lái shuō, jiànkāng zuì zhòngyào.', vi: 'Đối với tôi mà nói, sức khỏe là quan trọng nhất.' },
      { cn: '<span class="hl">对</span>初学者<span class="hl">来说</span>，这很难。', py: 'Duì chū xuézhě lái shuō, zhè hěn nán.', vi: 'Đối với người mới học mà nói, điều này rất khó.' },
      { cn: '<span class="hl">对</span>中国人<span class="hl">来说</span>，过年很重要。', py: 'Duì Zhōngguó rén lái shuō, guò nián hěn zhòngyào.', vi: 'Đối với người Trung Quốc mà nói, đón tết rất quan trọng.' }
    ]
  },
  {
    id: 'g023', level: '3', levelRange: '3-4',
    title: '正在...呢 - Đang...', pattern: '正/正在 + V + 呢',
    vi: 'Nhấn mạnh hành động đang diễn ra tại thời điểm nói (Progressive aspect).',
    examples: [
      { cn: '我<span class="hl">正在</span>开会<span class="hl">呢</span>。', py: 'Wǒ zhèngzài kāihuì ne.', vi: 'Tôi đang họp đây.' },
      { cn: '他<span class="hl">正</span>在睡觉<span class="hl">呢</span>，别打扰他。', py: 'Tā zhèng zài shuìjiào ne, bié dǎrǎo tā.', vi: 'Anh ấy đang ngủ, đừng làm phiền anh ấy.' },
      { cn: '她<span class="hl">正</span>跟朋友聊天<span class="hl">呢</span>。', py: 'Tā zhèng gēn péngyǒu liáotiān ne.', vi: 'Cô ấy đang trò chuyện với bạn bè.' }
    ]
  },
  {
    id: 'g024', level: '5', levelRange: '5-6',
    title: '何况 - Huống hồ là', pattern: 'Statement, 何况 + [more extreme case]',
    vi: 'Câu tăng tiến, dùng để thêm luận điểm mạnh hơn: "Đã vậy... huống hồ là..."',
    examples: [
      { cn: '大人都做不到，<span class="hl">何况</span>小孩子呢？', py: 'Dàrén dōu zuò bù dào, hékuàng xiǎo háizi ne?', vi: 'Người lớn còn không làm được, huống hồ là trẻ con?' },
      { cn: '这件事我都不清楚，<span class="hl">何况</span>他呢。', py: 'Zhè jiàn shì wǒ dōu bù qīngchǔ, hékuàng tā ne.', vi: 'Việc này tôi còn không rõ, huống hồ là anh ta.' },
      { cn: '一个人完成都难，<span class="hl">何况</span>短时间内。', py: 'Yī gè rén wánchéng dōu nán, hékuàng duǎn shíjiān nèi.', vi: 'Một người làm xong đã khó, huống hồ là trong thời gian ngắn.' }
    ]
  },
  {
    id: 'g025', level: '6', levelRange: '5-6',
    title: '非...不可 - Nhất định phải...', pattern: 'S + 非 + V + 不可',
    vi: 'Nhấn mạnh sự bắt buộc mạnh, không thể không làm. Tương đương "nhất định phải".',
    examples: [
      { cn: '这件事<span class="hl">非</span>你去做<span class="hl">不可</span>。', py: 'Zhè jiàn shì fēi nǐ qù zuò bùkě.', vi: 'Việc này nhất định phải bạn làm mới được.' },
      { cn: '这个病<span class="hl">非</span>手术<span class="hl">不可</span>。', py: 'Zhège bìng fēi shǒushù bùkě.', vi: 'Bệnh này nhất định phải phẫu thuật.' },
      { cn: '你<span class="hl">非</span>去<span class="hl">不可</span>吗？', py: 'Nǐ fēi qù bùkě ma?', vi: 'Nhất định bạn phải đi sao?' }
    ]
  }
];

/**
 * Vietnamese translations for common words (English -> Vietnamese)
 * This handles the translation layer since the HSK dataset is in English
 */
const EN_TO_VI = {
  // Common verbs
  'to love': 'yêu; yêu thích',
  'love': 'tình yêu; yêu',
  'to go': 'đi',
  'to come': 'đến; đến nơi',
  'to eat': 'ăn',
  'to drink': 'uống',
  'to see': 'nhìn; xem',
  'to hear': 'nghe',
  'to speak': 'nói',
  'to say': 'nói; bảo',
  'to want': 'muốn',
  'to have': 'có',
  'to be': 'là',
  'to do': 'làm',
  'to make': 'làm; chế tạo',
  'to know': 'biết',
  'to understand': 'hiểu',
  'to think': 'nghĩ',
  'to work': 'làm việc',
  'to study': 'học; học tập',
  'to buy': 'mua',
  'to sell': 'bán',
  'to use': 'dùng; sử dụng',
  'to give': 'cho; tặng',
  'to take': 'lấy; mang',
  'to bring': 'mang đến',
  'to ask': 'hỏi',
  'to answer': 'trả lời',
  'to wait': 'đợi; chờ',
  'to help': 'giúp; giúp đỡ',
  'to write': 'viết',
  'to read': 'đọc',
  'to run': 'chạy',
  'to walk': 'đi bộ',
  'to sit': 'ngồi',
  'to stand': 'đứng',
  'to sleep': 'ngủ',
  'to wake': 'thức dậy',
  'to open': 'mở',
  'to close': 'đóng',
  'to start': 'bắt đầu',
  'to finish': 'kết thúc; xong',
  'to return': 'trở về; trả lại',
  'to arrive': 'đến nơi',
  'to leave': 'rời đi',
  'to enter': 'vào; đi vào',
  'to feel': 'cảm thấy',
  'to live': 'sống; ở',
  'to die': 'chết',
  'to laugh': 'cười',
  'to cry': 'khóc',
  'to play': 'chơi',
  'to swim': 'bơi lội',
  'to sing': 'hát',
  'to dance': 'nhảy múa',
  'to travel': 'du lịch',
  // Common adjectives
  'good': 'tốt',
  'bad': 'xấu; tệ',
  'big': 'lớn; to',
  'small': 'nhỏ',
  'new': 'mới',
  'old': 'cũ; già',
  'long': 'dài',
  'short': 'ngắn; thấp',
  'tall': 'cao',
  'beautiful': 'đẹp',
  'hot': 'nóng',
  'cold': 'lạnh',
  'fast': 'nhanh',
  'slow': 'chậm',
  'happy': 'vui; hạnh phúc',
  'sad': 'buồn',
  'expensive': 'đắt',
  'cheap': 'rẻ',
  'difficult': 'khó',
  'easy': 'dễ',
  'busy': 'bận rộn',
  'free': 'rảnh; miễn phí',
  'important': 'quan trọng',
  'interesting': 'thú vị',
  'tired': 'mệt',
  'hungry': 'đói',
  'full': 'no; đầy',
  'clean': 'sạch',
  'dirty': 'bẩn',
  'strong': 'mạnh',
  'safe': 'an toàn',
  'correct': 'đúng',
  'wrong': 'sai',
  // Common nouns
  'person': 'người',
  'people': 'người; mọi người',
  'man': 'đàn ông',
  'woman': 'phụ nữ',
  'child': 'trẻ em',
  'father': 'bố; cha',
  'mother': 'mẹ',
  'family': 'gia đình',
  'friend': 'bạn bè',
  'teacher': 'giáo viên',
  'student': 'học sinh; sinh viên',
  'doctor': 'bác sĩ',
  'house': 'nhà',
  'school': 'trường học',
  'work': 'công việc; làm việc',
  'money': 'tiền',
  'time': 'thời gian',
  'day': 'ngày',
  'year': 'năm',
  'water': 'nước',
  'food': 'đồ ăn; thức ăn',
  'book': 'sách',
  'car': 'xe hơi; ô tô',
  'phone': 'điện thoại',
  'computer': 'máy tính',
  'country': 'đất nước; quốc gia',
  'city': 'thành phố',
  'company': 'công ty',
  'problem': 'vấn đề',
  'question': 'câu hỏi',
  'answer': 'câu trả lời',
  'news': 'tin tức',
  'language': 'ngôn ngữ; tiếng',
};

/**
 * Part of speech translations
 */
const POS_MAP = {
  'n': 'Danh từ',
  'v': 'Động từ', 
  'a': 'Tính từ',
  'ad': 'Tính trạng từ',
  'an': 'Danh tính từ',
  'd': 'Phó từ',
  'p': 'Giới từ',
  'c': 'Liên từ',
  'cc': 'Liên từ phối hợp',
  'm': 'Số từ',
  'q': 'Lượng từ',
  'r': 'Đại từ',
  'y': 'Trợ từ',
  'e': 'Thán từ',
  'vn': 'Động danh từ',
  'vd': 'Động phó từ',
  'nr': 'Danh từ riêng (người)',
  'ns': 'Danh từ riêng (địa danh)',
  'nz': 'Danh từ riêng',
  'f': 'Từ vị trí',
  's': 'Từ vị trí',
  't': 'Danh từ thời gian',
  'g': 'Hình vị từ',
  'l': 'Thành ngữ',
  'b': 'Tính từ phi cị',
  'z': 'Trạng thái từ',
  'Mg': 'Số thứ tự',
  'k': 'Hậu tố vị trí',
  'u': 'Trợ từ',
};

/**
 * Translate English meaning to Vietnamese (best effort)
 */
function translateToVi(enMeanings) {
  if (!enMeanings || !enMeanings.length) return '';
  
  const results = [];
  for (const meaning of enMeanings.slice(0, 3)) {
    const lower = meaning.toLowerCase().replace(/^to /, 'to ');
    
    // Direct lookup
    if (EN_TO_VI[lower]) { results.push(EN_TO_VI[lower]); continue; }
    if (EN_TO_VI[meaning]) { results.push(EN_TO_VI[meaning]); continue; }
    
    // Try without "to"
    const withoutTo = meaning.replace(/^to /, '');
    if (EN_TO_VI['to ' + withoutTo.toLowerCase()]) {
      results.push(EN_TO_VI['to ' + withoutTo.toLowerCase()]);
      continue;
    }
    
    // Keep English if no translation
    results.push(meaning);
  }
  return results.join('; ');
}

/**
 * Get HSK level from level codes in the dataset
 * Level codes: t1=old1, n1=new1, t2=old2, n2=new2, etc. o=oral
 */
function getHSKLevel(levelCodes) {
  if (!levelCodes || !levelCodes.length) return 7;
  
  const levels = levelCodes.map(code => {
    const match = code.match(/[tn](\d)/);
    return match ? parseInt(match[1]) : 7;
  });
  
  return Math.min(...levels);
}

// Export globals
window.GRAMMAR_DATA = GRAMMAR_DATA;
window.translateToVi = translateToVi;
window.getHSKLevel = getHSKLevel;
window.POS_MAP = POS_MAP;

console.log('📖 Grammar data loaded:', GRAMMAR_DATA.length, 'patterns');
