/*
 * หัวข้อ 04 รอยทางแห่งศรัทธา: ไทม์ไลน์รายวัน แตะวันที่เพื่อดูรายละเอียด
 * เนื้อหาแต่ละวันใส่ใน DAYS (title = หัวเรื่อง/สถานที่, text = รายละเอียด, photos = รายการไฟล์รูป)
 * events = กิจกรรมในวันนั้น (caption = ข้อความใต้ภาพ) แสดงเป็นไทม์ไลน์แบบแผนที่ (เวลา ชื่อกิจกรรม สถานที่) แตะเพื่อดูรายละเอียด
 *   { time, title, place, map (คำค้นใน Google Maps), text, photos }
 * ลิงก์ของแต่ละวันคือ #day-1 … #day-18 และกิจกรรมคือ #day-2-1
 */
(function () {
  const DAYS = [
    { date: '30 พ.ย. 2569' },
    {
      date: '1 ธ.ค. 2569',
      events: [
        { time: '08.00 น.', title: 'อุปสมบท สามเณรชุดที่ 2-7', place: 'ณ อุโบสถ วัดไทยพุทธคยา', map: 'Wat Thai Buddhagaya, Bodh Gaya' },
        { time: '13.00 น.', title: 'อุปสมบท สามเณรชุดที่ 8-14', place: 'ณ อุโบสถ วัดไทยพุทธคยา', map: 'Wat Thai Buddhagaya, Bodh Gaya' }
      ]
    },
    {
      date: '2 ธ.ค. 2569',
      events: [
        { time: '08.00 น.', title: 'ออกรับบิณฑบาต', place: 'เส้นทางวัดไทยพุทธคยา-ข้ามแม่น้ำเนรัญชราวาส-สถูปกุฏินางสุชาดา', map: 'Sujata Stupa, Bakraur, Bodh Gaya', caption: 'แม่น้ำเนรัญชรา: ทรงสรงน้ำในแม่น้ำ เสวยข้าวมธุปายาสที่นางสุชาดานำมาถวาย และทรงอธิษฐานลอยถาดทองคำก่อนตรัสรู้ใต้ต้นพระศรีมหาโพธิ์' },
        { time: '11.00 น.', title: 'ฉันภัตตาหารเพล', place: 'ณ สถูปกุฏินางสุชาดา', map: 'Sujata Stupa, Bakraur, Bodh Gaya', caption: 'เชื่อว่าเคยเป็นที่พำนักของนางสุชาดา เป็นสถูปเนินอิฐโบราณ มีหลักฐานการสร้างเริ่มแรกในยุคก่อนพุทธกาล/ราวพุทธศตวรรษที่ 2 เคยมีเสาอโศกอยู่ในพื้นที่ ก่อนถูกย้ายออกไปช่วงพุทธทศวรรษ 2340 และย้ายไปไว้ที่พุทธคยาในปี พ.ศ. 2499' },
        { time: '14.30 น.', title: 'แจกทานเด็ก', place: 'วัดไทยพุทธคยา', map: 'Wat Thai Buddhagaya, Bodh Gaya' },
        { time: '16.00 น.', title: 'ถวายผ้าห่มสักการะ แด่พระพุทธเมตตา', place: 'ณ เจดีย์พุทธคยา', map: 'Mahabodhi Temple, Bodh Gaya', caption: 'พระพุทธรูปสำคัญที่ประดิษฐานอยู่ภายในพระมหาเจดีย์พุทธคยา เป็นพระพุทธรูปปางมารวิชัย ศิลปะสมัยปาละ อายุกว่า 1,400 ปี แกะสลักจากหินแกรนิตสีดำ และปิดทองคำอร่ามทั้งองค์' }
      ]
    },
    {
      date: '3 ธ.ค. 2569',
      events: [
        { time: '09.00 น.', title: 'ศึกษาพระกรรมฐาน', place: 'โดยพระครูสังฆรักษ์ กมลชัย พระวิปัสสนาจารย์ ณ ห้องวิปัสสนา ชั้น 2 วัดไทยพุทธคยา', map: 'Wat Thai Buddhagaya, Bodh Gaya' },
        { time: '13.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์', place: 'ณ ต้นอัชชปาลนิโครธ สถานที่นางสุชาดาถวายข้าวมธุปายาส', map: 'Sujata Temple, Bodh Gaya', caption: 'ต้นอชปาลนิโครธ: ต้นไทรใหญ่ในพุทธประวัติที่ตั้งอยู่บริเวณพุทธคยา รัฐพิหาร เป็นจุดที่นางสุชาดาธิดาเศรษฐีแห่งตำบลอุรุเวลาเสนานิคมนำข้าวมธุปายาสใส่ถาดทองคำมาถวายด้วยเข้าใจว่าเป็นรุกขเทวดา เมื่อพระโพธิสัตว์เสวยแล้วจึงเสด็จไปลอยถาดทองที่แม่น้ำเนรัญชราก่อนวันตรัสรู้ และเป็นหนึ่งในสัตตมหาสถาน คือสถานที่ที่พระพุทธเจ้าเสด็จมาประทับเสวยวิมุตติสุขเป็นเวลา 7 วัน ในสัปดาห์ที่ 5' },
        { time: '16.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์', place: 'ณ เขาดงคสิริ สถานที่บำเพ็ญทุกรกิริยา', map: 'Dungeshwari Cave Temples, Gaya', caption: 'ถ้ำดงคสิริ: สถานที่บำเพ็ญทุกรกิริยา ในเขตอุรุเวลาเสนานิคม ใกล้แม่น้ำเนรัญชรา เมืองพุทธคยา รัฐพิหาร ทรงบำเพ็ญเพียรทรมานพระวรกาย (เช่น การลด/อดอาหาร กลั้นหายใจ กดเพดานด้วยลิ้น) เป็นเวลา 6 ปี โดยมีปัญจวัคคีย์คอยอุปัฏฐาก ก่อนทรงตระหนักว่าไม่ใช่ทางพ้นทุกข์ จึงหันกลับมาเสวยพระกระยาหารและเดินตามทางสายกลาง ประดิษฐานพระพุทธรูปปางบำเพ็ญทุกรกิริยาที่แสดงพระวรกายซูบผอมเห็นเส้นเอ็นและกระดูก' }
      ]
    },
    {
      date: '4 ธ.ค. 2569',
      events: [
        { time: '05.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์', place: 'ณ พระมูลคันธกุฎี บนเขาคิชฌกูฏ นาลันทา รัฐพิหาร', map: 'Vulture Peak, Rajgir, Bihar' },
        { time: '11.00 น.', title: 'ฉันภัตตาหารเพล', place: 'ณ วัดเวฬุวันมหาวิหาร เมืองราชคฤห์ รัฐพิหาร', map: 'Venuvan, Rajgir, Bihar' },
        { time: '12.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์-ทำประทักษิณ', place: 'ณ ลานพระปาฏิโมกข์ ในวัดเวฬุวันมหาวิหาร', map: 'Venuvan, Rajgir, Bihar' },
        { time: '14.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์', place: 'ณ มหาวิทยาลัยนาลันทา แคว้นมคธ กรุงราชคฤห์ รัฐพิหาร', map: 'Ruins of Nalanda Mahavihara, Nalanda, Bihar' },
        { time: '17.30 น.', title: 'สักการะหลวงพ่อพุทธองค์ดำ', place: 'นอกเขตมหาวิทยาลัยนาลันทา รัฐพิหาร', map: 'Telia Bhandar Black Buddha, Nalanda, Bihar' },
        { time: '19.30 น.', title: 'เดินทางถึง', place: 'ณ วัดไทยนาลันทา', map: 'Wat Thai Nalanda, Bihar' },
        { time: '20.00 น.', title: 'ทอดผ้าป่า', place: 'ณ อุโบสถ วัดไทยนาลันทา', map: 'Wat Thai Nalanda, Bihar' }
      ]
    },
    {
      date: '5 ธ.ค. 2569',
      events: [
        { time: '06.30 น.', title: 'สักการะ-เจริญพระพุทธมนต์', place: 'ยังปาวาลเจดีย์ เมืองเวสาลี รัฐพิหาร', map: 'Relic Stupa, Vaishali, Bihar' },
        { time: '13.30 น.', title: 'สักการะ-เจริญพระพุทธมนต์-ทำประทักษิณ', place: 'วัดป่ามหาวัน', map: 'Kolhua, Vaishali, Bihar' },
        { time: '18.30 น.', title: 'วัดไทยกุสินาราเฉลิมราชย์', place: '', map: 'Wat Thai Kusinara Chalermraj, Kushinagar' }
      ]
    },
    {
      date: '6 ธ.ค. 2569',
      events: [
        { time: '07.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์-ทำประทักษิณ', place: 'ณ สถานที่ปรินิพพาน (สังเวชนียสถาน) สาลวโนทยาน เมืองกุสินารา (กุศินคร) รัฐอุตตรประเทศ', map: 'Mahaparinirvana Temple, Kushinagar' },
        { time: '08.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์-ทำประทักษิณ-ถวายผ้าคลุม พระพุทธรูปหินทรายปางปรินิพพาน', place: 'ณ มหาปรินิพพานวิหารและสถูป', map: 'Mahaparinirvana Temple, Kushinagar' },
        { time: '11.00 น.', title: 'ออกรับบิณฑบาต ฉันภัตตาหารเพล', place: 'ณ ลานธรรมโพธิวงศ์', map: 'Wat Thai Kusinara Chalermraj, Kushinagar' },
        { time: '15.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์-ทำประทักษิณ', place: 'มกุฏพันธนเจดีย์ (รัมภาร์สถูป) สถานที่ถวายพระเพลิง', map: 'Ramabhar Stupa, Kushinagar' },
        { time: '17.00 น.', title: 'พิธีเจริญพระพุทธมนต์ ถวายในหลวง ร.9', place: 'ณ ลานพระบรมรูป และกราบสักการะพระบรมสารีริกธาตุ ณ วัดไทยกุสินาราเฉลิมราชย์', map: 'Wat Thai Kusinara Chalermraj, Kushinagar' }
      ]
    },
    {
      date: '7 ธ.ค. 2569',
      events: [
        { time: '08.00 น.', title: 'ออกรับบิณฑบาต โปรดชาวกุสินารา', place: '(หมู่บ้านอนุรุทวาร)', map: '26.7332547,83.8954807' },
        { time: '11.00 น.', title: 'ฉันภัตตาหารเพล', place: 'ณ ลานธรรมโพธิวงศ์ ณ วัดไทยกุสินาราเฉลิมราชย์', map: 'Wat Thai Kusinara Chalermraj, Kushinagar' },
        { time: '14.30 น.', title: 'สักการะ-เจริญพระพุทธมนต์-ทำประทักษิณ', place: 'ณ โทณพราหมณ์เจดีย์ สถานที่แบ่งแจกพระบรมสารีริกธาตุ เมืองกุสินารา', map: 'Dona Stupa, Kushinagar',
          caption: 'เป็นจุดที่โทณพราหมณ์ใช้ทะนานทองตวงแบ่งพระบรมสารีริกธาตุออกเป็น 8 ส่วน (ราชคฤห์ เวสาลี กบิลพัสดุ์ อัลปัปปะ รามคาม เวฏฐทีปกะ ปาวา และกุสินารา) หลังการถวายพระเพลิงพระพุทธสรีระ' },
        { time: '15.30 น.', title: 'สักการะ-เจริญพระพุทธมนต์พระพุทธรูปปางมารวิชัย (ภูมิผัสสะ)', place: 'วิหารมถากัวร์ เมืองกุสินารา', map: 'Mathakuar Temple, Kushinagar',
          caption: 'ประดิษฐานพระพุทธรูปปางมารวิชัย (ภูมิผัสสะ) ขนาดความสูงประมาณ 3.05 เมตร สลักจากหินสีน้ำเงินก้อนเดียวจากแถบเมืองคยา คาดว่าสร้างราวคริสต์ศตวรรษที่ 10–11 เชื่อมโยงกับสถานที่ที่พระพุทธเจ้าทรงแสดงพระธรรมเทศนาครั้งสุดท้ายก่อนเสด็จดับขันธปรินิพพาน' },
        { time: '18.00 น.', title: 'สวดมนต์ทำวัตรเย็น', place: 'ณ พระมหาธาตุเฉลิมราชศรัทธา วัดไทยกุสินาราเฉลิมราชย์', map: 'Wat Thai Kusinara Chalermraj, Kushinagar' }
      ]
    },
    {
      date: '8 ธ.ค. 2569',
      events: [
        { time: '11.00 น.', title: 'พิธีถวายผ้าป่า และฉันภัตตาหารเพล', place: 'ณ วัดไทยนวราชรัตนาราม 960', map: 'วัดไทยนวราชรัตนาราม' },
        {
          time: '15.30 น.', title: 'สักการะ-เจริญพระพุทธมนต์-ทำประทักษิณ', place: 'ณ รามสถูป', map: 'Ramagrama Stupa, Nawalparasi, Nepal',
          caption: 'โบราณสถานทางพุทธศาสนา เมืองปาราซี (Nawalparasi) ประเทศเนปาล ซึ่งเชื่อกันว่าเป็น 1 ใน 8 สถานที่บรรจุพระบรมสารีริกธาตุส่วนแบ่งหลังพุทธปรินิพพาน ที่ยังไม่ถูกขุดเปิดหรือรื้อย้ายพระบรมสารีริกธาตุในสมัยพระเจ้าอโศกมหาราช ต่างจากสถูปส่วนใหญ่ที่ถูกอัญเชิญไปสร้างใหม่ และตำนานพญานาครักษา'
        },
        { time: '19.00 น.', title: 'เดินทางถึง', place: 'ณ วัดไทยลุมพินี ประเทศเนปาล', map: 'Wat Thai Lumbini, Nepal' }
      ]
    },
    {
      date: '9 ธ.ค. 2569',
      events: [
        {
          time: '07.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์', place: 'ณ วิหารมายาเทวี ประเทศเนปาล', map: 'Maya Devi Temple, Lumbini, Nepal',
          caption: 'เป็นพุทธศาสนสถานโบราณและแหล่งมรดกโลกของยูเนสโกที่เชื่อกันว่าเป็นจุดประสูติของพระเจ้าสิทธัตถะ (สังเวชนียสถาน)'
        },
        { time: '11.00 น.', title: 'ฉันภัตตาหารเพล', place: 'ริมสระโบกขรณี ณ วัดไทยลุมพินี', map: 'Wat Thai Lumbini, Nepal' },
        { time: '12.30 น.', title: 'ทอดผ้าป่าบำรุงพระอาราม', place: 'ณ พระอุโบสถ วัดไทยลุมพินี', map: 'Wat Thai Lumbini, Nepal' },
        {
          time: '15.00 น.', title: 'ฟังธรรมบรรยาย-กราบสักการะ-เจริญพระพุทธมนต์', place: 'ณ พระราชวังกบิลพัสดุ์', map: 'Tilaurakot, Kapilvastu, Nepal',
          caption: 'วังหลวงของกรุงกบิลพัสดุ์ เมืองหลวงแคว้นสักกะ และเป็นที่ประทับของพระเจ้าสุทโธทนะ พระนางสิริมหามายา รวมถึงเจ้าชายสิทธัตถะ (พระโคตมพุทธเจ้า) จนเสด็จออกผนวชเมื่อพระชนมายุ 29 พรรษา'
        },
        { time: '15.30 น.', title: 'วัดนิโครธาราม', place: '', map: 'Kudan, Kapilvastu, Nepal', text: '• เข้าสักการะ ทำประทักษิณ\n• ฟังธรรมบรรยาย\n• สวดมนต์ทำวัตรเย็น เจริญภาวนา' },
        { time: '18.00 น.', title: 'เดินทางถึง', place: 'ณ วัดไทยลุมพินี', map: 'Wat Thai Lumbini, Nepal', text: '• รับน้ำปานะ' }
      ]
    },
    {
      date: '10 ธ.ค. 2569',
      events: [
        { time: '15.30 น.', title: 'ทอดผ้าป่าบำรุงสังฆาราม', place: 'ณ วัดสิทธาราชมณเทียร รัฐอุตตรประเทศ ประเทศอินเดีย', map: 'วัดสิทธาราชมณเทียร อุตตรประเทศ', text: 'เดินทางถึงวัดสิทธาราชมณเทียร' },
        { time: '18.00 น.', title: 'เดินทางถึง', place: 'ณ วัดไทยเชตวันมหาวิหาร นครสาวัตถี รัฐอุตตรประเทศ', map: 'Wat Thai Jetavana Mahavihara, Shravasti' }
      ]
    },
    {
      date: '11 ธ.ค. 2569',
      events: [
        { time: "08.00 น.", title: "สักการะ-ฟังบรรยาย", place: "ณ บ้านของอนาถบิณฑิกเศรษฐี (สุทัตตเศรษฐี) โบราณสถานเมืองสาวัตถี แคว้นโกศล (ปัจจุบันอยู่ในรัฐอุตตรประเทศ ประเทศอินเดีย)", map: "Anathapindika Stupa, Shravasti", caption: "คหบดีและผู้มีจิตศรัทธาหลักในสมัยพุทธกาล ผู้ซื้อที่ดินสร้างวัดพระเชตวันมหาวิหารถวายพระพุทธเจ้า (ซึ่งประทับจำพรรษาถึง 19 พรรษา) และได้รับยกย่องเป็นเอตทัคคะด้านผู้เป็นทายก" },
        { time: "08.30 น.", title: "สักการะ-เจริญพระพุทธมนต์", place: "ณ บ้านองคุลิมาล (หรือจุดที่เชื่อว่าเป็นบ้านของบิดาพระองคุลิมาลเถระ / สถูปองคุลิมาล) เมืองสาวัตถี แคว้นโกศล (ปัจจุบันอยู่ รัฐอุตตรประเทศ)", map: "Angulimala Stupa, Shravasti", caption: "ภูมิหลังครอบครัวเดิมชื่อ อหิงสกะ เป็นบุตรของพราหมณ์ปุโรหิตประจำราชสำนักพระเจ้าปเสนทิโกศลแห่งเมืองสาวัตถี และมารดาชื่อนางมันตานี อาจารย์ทิศาปาโมกข์ ประจำสำนักตักศิลา หลงเชื่อคำยุยงผู้อื่น แต่ไม่กล้าลงมือฆ่าอหิงสกะ จึงออกอุบายหลอกอหิงสกะว่า หากต้องการสำเร็จวิชาขั้นสูงสุด จะต้องหา \"นิ้วมือขวาของคน 1,000 นิ้ว\" มาเป็นค่าบูชาครู (คุรุทักษิณา) โดยอาจารย์หวังว่าอหิงสกะจะถูกชาวบ้านหรือทหารรุมฆ่าตายไปเองระหว่างที่ออกล่านิ้ว จึงได้ชื่อว่า องคุลิมาล (ผู้มีนิ้วมือเป็นพวงมาลัย) จนได้พบพระพุทธเจ้าที่ทรงโปรดให้หยุดกรรมและกลับใจออกบวช จนบรรลุเป็นพระอรหันต์" },
        { time: "09.00 น.", title: "สักการะ-เจริญพระพุทธมนต์", place: "ณ พระมูลคันธกุฎี วัดพระเชตวันมหาวิหาร เมืองสาวัตถี รัฐอุตตรประเทศ", map: "Gandhakuti, Jetavana, Shravasti", caption: "วัดพระเชตวันมหาวิหาร: อารามสำคัญในสมัยพุทธกาลที่เมืองสาวัตถี รัฐอุตตรประเทศ ซึ่งท่านอนาถบิณฑิกเศรษฐีซื้อที่ดินสวนของเจ้าเชตแล้วสร้างวัดถวายพระพุทธเจ้า เป็นวัดที่พระพุทธเจ้าเสด็จประทับจำพรรษานานที่สุดแห่งหนึ่ง (ตามแหล่งข้อมูลระบุ 19 พรรษา)" },
        { time: "10.00 น.", title: "สักการะ-เจริญพระพุทธมนต์", place: "ณ อานันทโพธิ์ วัดเชตวันมหาวิหาร", map: "Anandabodhi Tree, Jetavana, Shravasti", caption: "ต้นโพธิ์สำคัญที่ปลูกไว้บริเวณทางเข้า วัดเชตวันมหาวิหาร นครสาวัตถี รัฐอุตตรประเทศ ประเทศอินเดีย เพื่อใช้เป็นสิ่งระลึกและสักการะแทนพระพุทธเจ้าในยามที่เสด็จจาริกไปที่อื่น ตามความเชื่อและเล่าขานในพุทธประวัติ ต้นนี้สืบเชื้อสายหรือปลูกจากเมล็ด/หน่อของต้นพระศรีมหาโพธิ์ ณ พุทธคยา สถานที่ตรัสรู้" },
        { time: "13.00 น.", title: "เข้าสักการะ-เจริญพระพุทธมนต์", place: "ณ วัดบุพพารามมหาวิหาร อารามสำคัญสมัยพุทธกาล นครสาวัตถี (แคว้นโกศล) รัฐอุตตรประเทศ", map: "Purvaram, Shravasti", caption: "นางวิสาขามหาอุบาสิกาสร้างถวายและเป็นที่ตั้งของ “มิคารมาตุปราสาท” ปัจจุบันพื้นที่ดั้งเดิมไม่เหลือซากปรักหักพังให้เห็นเด่นชัด" },
        { time: "15.00 น.", title: "เจริญพระพุทธมนต์", place: "ณ ศูนย์ปฏิบัติธรรมแดนมหามงคลชัย (หรือ แดนมหามงคลชัย)", map: "แดนมหามงคลชัย สาวัตถี", text: "เป็นศูนย์ปฏิบัติธรรมและศาสนสถานพุทธในเมืองสาวัตถี (ศราวัสตี) รัฐอุตตรประเทศ", caption: "สร้างโดย อุบาสิกาบงกช สิทธิพล (แม่ชีมงกุฎ) มีพระเจดีย์ทองคำ เก็บแผ่นทองจารึกพระไตรปิฎกทั้งหมด 84,000 แผ่น บรรจุบนผนังเจดีย์ และพระพุทธรูปสำหรับสวดมนต์และปฏิบัติธรรม" },
        { time: "19.30 น.", title: "ถวายผ้าป่าบำรุงสังฆาราม", place: "ณ วัดไทยเชตวันมหาวิหาร สาวัตถี", map: "Wat Thai Jetavana Mahavihara, Shravasti" }
      ]
    },
    {
      date: '12 ธ.ค. 2569',
      events: [
        { time: '11.00 น.', title: 'ฉันภัตตาหารเพล', place: 'ณ วัดพระรามอโยธยา-อินเดีย', map: 'วัดพระรามอโยธยา อินเดีย' },
        { time: '12.00 น.', title: 'ร่วมเทปูนเสาโบสถ์มหาอุตม์ และอาคารปลดทุกข์-เห็นสุขทันตา และถวายผ้าป่าสร้างสังฆาราม', place: 'ณ วัดพระรามอโยธยา-อินเดีย', map: 'วัดพระรามอโยธยา อินเดีย' },
        { time: '18.00 น.', title: 'เดินทางถึง', place: 'ณ วัดไทยสารนาถ เมืองพาราณสี', map: 'Wat Thai Sarnath, Varanasi' }
      ]
    },
    {
      date: '13 ธ.ค. 2569',
      events: [
        { time: "07.00 น.", title: "สักการะ-เจริญพระพุทธมนต์", place: "ณ ป่าอิสิปตนมฤคทาย สังเวชนียสถาน เมืองพาราณสี รัฐอุตตรประเทศ และธรรมเมกขสถูป", map: "Dhamek Stupa, Sarnath, Varanasi", caption: "ป่าอิสิปตนมฤคทาย: จุดที่พระพุทธเจ้าทรงแสดงปฐมเทศนา ธัมมจักกัปปวัตตนสูตร แก่ปัญจวัคคีย์ในวันอาสาฬหบูชา, พระรัตนตรัยครบองค์ 3 ครั้งแรก และพระอัญญาโกณฑัญญะได้บรรลุธรรมเป็นพระสงฆ์รูปแรก\n\nธรรมเมกขสถูป: พระเจ้าอโศกมหาราชสร้างรำลึกถึงจุดแสดงปฐมเทศนา มรดกโลกยูเนสโกในปี พ.ศ. 2569 (2026)" },
        { time: "11.30 น.", title: "ฉันภัตตาหารเพล และถวายผ้าป่าสร้างสังฆาราม", place: "ณ วัดโพธิโมลีราชบัณฑิต 936 รัฐพิหาร", map: "วัดโพธิโมลีราชบัณฑิต" },
        { time: "17.00 น.", title: "เดินทางถึง", place: "ณ วัดไทยพุทธคยา", map: "Wat Thai Buddhagaya, Bodh Gaya" }
      ]
    },
    {
      date: '14 ธ.ค. 2569',
      events: [
        { time: '08.00 น.', title: 'พิธีรับฉายาบัตร / เกียรติบัตร', place: 'ณ พระอุโบสถ', map: 'Wat Thai Buddhagaya, Bodh Gaya' },
        { time: '18.45 น.', title: 'เดินทางถึงสนามบินสุวรรณภูมิ', place: '', map: 'Suvarnabhumi Airport' },
        { time: '20.00 น.', title: 'เดินทางถึงวัดบึงทองหลาง', place: '', map: 'วัดบึงทองหลาง' }
      ]
    },
    { date: '15 ธ.ค. 2569' },
    { date: '16 ธ.ค. 2569' },
    { date: '17 ธ.ค. 2569' }
  ];

  window.JOURNEY_DAYS = DAYS; // ใช้ร่วมกับหน้าแผนที่การเดินทาง (journey-map.js)
  const root = document.getElementById('journey');
  if (!root) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const list = () => `
    <a class="jmap-link" href="journey-map.html"><span aria-hidden="true">🗺</span> ดูแผนที่การเดินทางทั้งหมด</a>
    <ol class="tl">
      ${DAYS.map((d, i) => `<li class="tl__item">
        <a class="tl__btn" href="#day-${i + 1}">
          <span class="tl__day">วันที่ ${i + 1}</span>
          <span class="tl__date">${esc(d.date)}</span>
          ${d.title ? `<span class="tl__title">${esc(d.title)}</span>` : ''}
          ${(d.events || []).length ? `<span class="tl__title">${d.events.length} กิจกรรม</span>` : ''}
          <span class="tl__go" aria-hidden="true">›</span>
        </a>
      </li>`).join('')}
    </ol>`;

  // ตัดบรรทัดเฉพาะที่เว้นวรรคหรือหลังขีด ไม่ให้คำภาษาไทยขาดกลางคำ
  const keep = (t) => esc(t).split(' ').filter(Boolean).map((w) => w.replace(/-/g, '-<wbr>').split('<wbr>').map((part) => part.length > 18 ? part : `<span class="nw">${part}</span>`).join('<wbr>')).join(' ');
  const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
  const mapUrl = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);

  // กิจกรรมในวัน: ไทม์ไลน์แบบแผนที่ แต่ละรายการเป็นปุ่ม
  const events = (d, i) => `
    <ol class="mm">
      ${d.events.map((e, j) => `<li class="mm__item">
        <a class="mm__btn" href="#day-${i + 1}-${j + 1}">
          <span class="mm__pin">${PIN}<b>${j + 1}</b></span>
          <span class="mm__body">
            ${e.time ? `<span class="mm__time">${esc(e.time)}</span>` : ''}
            <span class="mm__title">${keep(e.title)}</span>
            ${e.place ? `<span class="mm__place">${keep(e.place)}</span>` : ''}
          </span>
          <span class="tl__go" aria-hidden="true">›</span>
        </a>
      </li>`).join('')}
    </ol>`;

  // รหัสของกิจกรรมสำหรับเก็บรูป เช่น d2-0800 (วันที่ 2 เวลา 08.00 น.)
  const keyOf = (i, j) => `d${i + 1}-${(DAYS[i].events[j].time || '').replace(/\D/g, '') || 'e' + (j + 1)}`;
  const MAX = 5;
  let photos = [];
  let curKey = '';
  let curCaption = ''; // ข้อความใต้ภาพของกิจกรรมที่เปิดอยู่

  const loadPhotos = async (k) => {
    const YB = window.YB;
    if (!YB) return null;
    try {
      const r = await fetch(`${YB.url}/rest/v1/yb_journey?select=photos&key=eq.${encodeURIComponent(k)}`, {
        headers: { apikey: YB.key, Authorization: `Bearer ${YB.key}` }, cache: 'no-store'
      });
      if (!r.ok) return null;
      const rows = await r.json();
      return (rows[0] && rows[0].photos) || [];
    } catch (e) { return null; }
  };
  // แก้ไขรูป: เลือกเพิ่ม/ทำเครื่องหมายลบ แล้วกด "บันทึก" ทีเดียว
  let editing = false;
  let pending = []; // รูปใหม่ที่ยังไม่บันทึก (data URL)
  let removing = new Set(); // รูปเดิมที่จะลบเมื่อบันทึก
  let isOnline = false;
  const left = () => MAX - (photos.length - removing.size) - pending.length;
  const renderPhotos = (online) => {
    if (online !== undefined) isOnline = online;
    const box = document.getElementById('jp');
    if (!box) return;
    const kept = photos.length - removing.size + pending.length;
    if (!editing) {
      box.innerHTML = `
        <p class="jp__head">ภาพบรรยากาศ <span>${photos.length} / ${MAX}</span></p>
        ${photos.length ? `<div class="jp__grid">${photos.map((u, n) => `<span class="jp__item">
          <img src="${esc(u)}" alt="ภาพที่ ${n + 1}" loading="lazy"></span>`).join('')}</div>` : '<p class="jp__empty">ยังไม่มีภาพ</p>'}
        ${curCaption ? `<p class="jp__caption">${esc(curCaption).replace(/\n/g, '<br>')}</p>` : ''}
        ${isOnline ? `<button type="button" class="jp__btn" data-jp="edit">${photos.length ? '✎ แก้ไขรูปภาพ' : '📷 เพิ่มรูปภาพ'}</button>` : ''}
        <p class="entry-msg" id="jp-msg" role="status"></p>`;
      return;
    }
    box.innerHTML = `
      <p class="jp__head">แก้ไขภาพบรรยากาศ <span>${kept} / ${MAX}</span></p>
      <div class="jp__grid is-edit">
        ${photos.map((u, n) => `<span class="jp__item${removing.has(u) ? ' is-removed' : ''}">
          <img src="${esc(u)}" alt="ภาพที่ ${n + 1}">
          <button type="button" class="jp__del" data-old="${n}" aria-label="${removing.has(u) ? 'เอาคืน' : 'ลบ'}ภาพที่ ${n + 1}">${removing.has(u) ? '↺' : '×'}</button>
          ${removing.has(u) ? '<span class="jp__tag">จะลบ</span>' : ''}
        </span>`).join('')}
        ${pending.map((u, n) => `<span class="jp__item is-new">
          <img src="${u}" alt="ภาพใหม่ ${n + 1}">
          <button type="button" class="jp__del" data-new="${n}" aria-label="ไม่เอาภาพใหม่ ${n + 1}">×</button>
          <span class="jp__tag">ใหม่</span>
        </span>`).join('')}
      </div>
      ${left() > 0 ? `<label class="fb-photos__add jp__add">📷 เลือกรูปภาพ (เพิ่มได้อีก ${left()} รูป)<input type="file" accept="image/*" multiple hidden id="jp-file"></label>` : ''}
      <div class="jp__actions">
        <button type="button" class="btn-main" data-jp="save">💾 บันทึก</button>
        <button type="button" class="jp__btn" data-jp="cancel">ยกเลิก</button>
      </div>
      <p class="entry-msg" id="jp-msg" role="status"></p>`;
  };
  const shrink = (file) => new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('เปิดรูปนี้ไม่ได้')); };
    img.src = url;
  });
  const resetEdit = () => { editing = false; pending = []; removing = new Set(); };
  const save = async () => {
    const msg = document.getElementById('jp-msg');
    if (!pending.length && !removing.size) { resetEdit(); renderPhotos(); return; }
    document.querySelectorAll('#jp button').forEach((b) => { b.disabled = true; });
    msg.textContent = 'กำลังบันทึก…';
    try {
      const r = await window.YB.call({ action: 'journey', key: curKey, add: pending, remove: [...removing] });
      photos = r.photos || [];
      resetEdit();
      renderPhotos();
      const m = document.getElementById('jp-msg');
      if (m) m.textContent = 'บันทึกเรียบร้อยแล้ว';
    } catch (err) {
      renderPhotos();
      const m = document.getElementById('jp-msg');
      if (m) m.textContent = 'บันทึกไม่สำเร็จ: ' + err.message;
    }
  };
  root.addEventListener('change', async (e) => {
    if (e.target.id !== 'jp-file') return;
    const files = [...e.target.files].slice(0, left());
    if (!files.length) return;
    const msg = document.getElementById('jp-msg');
    msg.textContent = 'กำลังเตรียมรูป…';
    for (const f of files) { try { pending.push(await shrink(f)); } catch (err) { /* ข้ามรูปที่เปิดไม่ได้ */ } }
    renderPhotos();
  });
  root.addEventListener('click', (e) => {
    const act = e.target.closest('[data-jp]');
    if (act) {
      const a = act.dataset.jp;
      if (a === 'edit') { editing = true; renderPhotos(); }
      if (a === 'cancel') { resetEdit(); renderPhotos(); }
      if (a === 'save') save();
      return;
    }
    const oldB = e.target.closest('[data-old]');
    if (oldB) {
      const u = photos[Number(oldB.dataset.old)];
      if (removing.has(u)) { if (left() > 0) removing.delete(u); } else removing.add(u);
      renderPhotos();
      return;
    }
    const newB = e.target.closest('[data-new]');
    if (newB) { pending.splice(Number(newB.dataset.new), 1); renderPhotos(); return; }
    const img = e.target.closest('.jp__item img');
    if (!img) return;
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.innerHTML = `<img src="${img.src}" alt="${esc(img.alt)}"><button type="button" class="lightbox__close" aria-label="ปิด">×</button>`;
    box.addEventListener('click', () => { box.remove(); document.body.classList.remove('no-scroll'); });
    document.body.appendChild(box);
    document.body.classList.add('no-scroll');
  });

  const eventDetail = (i, j) => {
    const d = DAYS[i];
    const e = d.events[j];
    const prev = j > 0 ? `<a class="pager__btn" href="#day-${i + 1}-${j}">‹ ก่อนหน้า</a>` : '<span></span>';
    const next = j < d.events.length - 1 ? `<a class="pager__btn" href="#day-${i + 1}-${j + 2}">ถัดไป ›</a>` : '<span></span>';
    return `
      <a class="tl-back" href="#day-${i + 1}">← กลับไปที่ ${esc(d.date)}</a>
      <article class="tl-detail">
        <p class="tl-detail__day">${esc(d.date)}${e.time ? ' · ' + esc(e.time) : ''}</p>
        <h2 class="tl-detail__event">${keep(e.title)}</h2>
        ${e.place ? `<p class="mm__place is-big">${PIN}<span>${keep(e.place)}</span></p>` : ''}
        ${e.map ? `<a class="mm__map" href="${mapUrl(e.map)}" target="_blank" rel="noopener">${PIN} เปิดแผนที่</a>` : ''}
        ${e.text ? `<div class="tl-detail__text">${esc(e.text).replace(/\n/g, '<br>')}</div>` : ''}
        <section class="jp" id="jp"><p class="jp__empty">กำลังโหลดภาพ…</p></section>
      </article>
      <nav class="tl-pager">${prev}${next}</nav>`;
  };

  const detail = (i) => {
    const d = DAYS[i];
    const prev = i > 0 ? `<a class="pager__btn" href="#day-${i}">‹ ${esc(DAYS[i - 1].date)}</a>` : '<span></span>';
    const next = i < DAYS.length - 1 ? `<a class="pager__btn" href="#day-${i + 2}">${esc(DAYS[i + 1].date)} ›</a>` : '<span></span>';
    return `
      <a class="tl-back" href="#">← กลับไปที่ไทม์ไลน์</a>
      <article class="tl-detail">
        <p class="tl-detail__day">วันที่ ${i + 1} ของการเดินทาง</p>
        <h2 class="tl-detail__date">${esc(d.date)}</h2>
        ${d.title ? `<p class="tl-detail__title">${esc(d.title)}</p>` : ''}
        ${d.text ? `<div class="tl-detail__text">${esc(d.text).replace(/\n/g, '<br>')}</div>` : ''}
        ${(d.events || []).length ? events(d, i) : ''}
        ${!(d.events || []).length ? '<section class="jp" id="jp"><p class="jp__empty">กำลังโหลดภาพ…</p></section>' : ''}
        ${(d.photos || []).length ? `<div class="tl-detail__pics">${d.photos.map((u) => `<img src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>` : ''}
      </article>
      <nav class="tl-pager">${prev}${next}</nav>`;
  };

  const show = () => {
    resetEdit();
    const m = /^#day-(\d+)(?:-(\d+))?$/.exec(location.hash);
    const i = m ? Number(m[1]) - 1 : -1;
    const j = m && m[2] ? Number(m[2]) - 1 : -1;
    if (i >= 0 && i < DAYS.length && j >= 0 && j < (DAYS[i].events || []).length) {
      root.innerHTML = eventDetail(i, j);
      window.scrollTo(0, 0);
      const k = curKey = keyOf(i, j);
      curCaption = DAYS[i].events[j].caption || '';
      photos = [];
      loadPhotos(k).then((p) => {
        if (curKey !== k) return;
        photos = p || [];
        renderPhotos(p !== null);
      });
    } else if (i >= 0 && i < DAYS.length) {
      root.innerHTML = detail(i);
      window.scrollTo(0, 0);
      // วันที่ยังไม่มีกิจกรรมย่อย: อัปโหลดภาพของทั้งวันได้ 5 ภาพ
      curKey = '';
      if (!(DAYS[i].events || []).length) {
        const k = curKey = `d${i + 1}-day`;
        curCaption = DAYS[i].caption || '';
        photos = [];
        loadPhotos(k).then((p) => {
          if (curKey !== k) return;
          photos = p || [];
          renderPhotos(p !== null);
        });
      }
    } else {
      curKey = '';
      root.innerHTML = list();
    }
  };
  window.addEventListener('hashchange', show);
  show();
})();
