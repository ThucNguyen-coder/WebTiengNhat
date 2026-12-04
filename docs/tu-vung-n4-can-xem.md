# Từ vựng N4 (Minna no Nihongo bài 26–50): danh sách cần xem lại

Tài liệu này do `scripts/n4-to-sql.mjs` tạo từ tệp Excel của trung tâm, đi cùng `supabase/seed-n4-minna.sql`.
Nhờ cô xem lại các từ đã sửa và đã bỏ. Muốn đổi, có thể sửa ngay trong trang **Quản lý nội dung**
sau khi đã nạp, hoặc báo lại để sửa script.

**Tổng:** 1136 dòng từ trong tệp gốc, nạp **1085** từ, sửa tay **17** từ, bỏ **51** dòng.

## Cách chuyển tự động

- Cách đọc lấy từ cột **Từ vựng**, chữ Nhật lấy từ cột **Kanji** (trống thì dùng cách đọc).
- Bỏ nhóm động từ (I), (II), (III), phần chú thích trong ngoặc vuông `[...]`, dấu `～ 〜 ― －` và khoảng trắng.
- Nghĩa nhiều dòng được nối bằng "; " (dòng chỉ là chú thích trong ngoặc tròn thì nối bằng dấu cách).

## Số từ mỗi bài

| Bài | Trong tệp gốc | Bỏ | Nạp | Trong đó sửa tay |
|---|---|---|---|---|
| 26 | 47 | 2 | 45 | 1 |
| 27 | 44 | 1 | 43 | 0 |
| 28 | 54 | 0 | 54 | 0 |
| 29 | 52 | 2 | 50 | 0 |
| 30 | 48 | 0 | 48 | 1 |
| 31 | 40 | 4 | 36 | 1 |
| 32 | 57 | 1 | 56 | 0 |
| 33 | 50 | 0 | 50 | 0 |
| 34 | 50 | 0 | 50 | 1 |
| 35 | 55 | 13 | 42 | 0 |
| 36 | 40 | 1 | 39 | 1 |
| 37 | 62 | 7 | 55 | 0 |
| 38 | 57 | 3 | 54 | 2 |
| 39 | 51 | 0 | 51 | 0 |
| 40 | 62 | 4 | 58 | 2 |
| 41 | 60 | 1 | 59 | 1 |
| 42 | 54 | 5 | 49 | 0 |
| 43 | 25 | 0 | 25 | 0 |
| 44 | 45 | 1 | 44 | 1 |
| 45 | 28 | 0 | 28 | 4 |
| 46 | 32 | 0 | 32 | 0 |
| 47 | 34 | 0 | 34 | 0 |
| 48 | 22 | 0 | 22 | 0 |
| 49 | 34 | 4 | 30 | 1 |
| 50 | 33 | 2 | 31 | 1 |

## Từ đã sửa tay

| Bài | Trước (Từ vựng / Kanji) | Sau (cách đọc / chữ Nhật) | Nghĩa | Lý do |
|---|---|---|---|---|
| 26 | 〜会社 / ～がいしゃ | がいしゃ / 会社 | công ty ~ | Hai cột Từ vựng và Kanji bị đảo chỗ |
| 30 | ～とか、～とか / (trống) | とか / とか | như (là) ~, như (là) ~ | Mẫu lặp "～とか、～とか", giữ một lần "とか" |
| 31 | ーごう / ー号 | ごう / 号 | số (hiệu)~ | Dấu "ー" ở đầu chỉ là chỗ điền số |
| 34 | 4ぶんの１　（１/４） / 4分の１　（１/４） | よんぶんのいち / 4分の1 | một phần tư | Viết số bằng kana, bỏ phần "(1/4)" |
| 36 | まいとし（まいねん） / 毎年 | まいとし / 毎年 | hàng năm | Có hai cách đọc, giữ cách đầu (まいねん cũng đúng) |
| 38 | ５ねんせい / ５年生 | ごねんせい / 5年生 | học sinh năm thứ 5 | Viết số bằng kana |
| 38 | ―点（てん） / ―点 | てん / 点 | - điểm | Cột Từ vựng ghi chữ Hán, lấy cách đọc trong ngoặc |
| 40 | ―ほん（―ぽん、―ぼん） / ―本 | ほん / 本 | ― cái (đơn vị đếm vật dài) | Bỏ các biến âm ぽん, ぼん |
| 40 | ―はい（―ぱい、―ばい） / ―杯 | はい / 杯 | ―chén, ―cốc | Bỏ các biến âm ぱい, ばい |
| 41 | このあいだい / この間 | このあいだ / この間 | vừa rồi | Lỗi đánh máy, thừa chữ い |
| 44 | DVD / (trống) | ディーブイディー / DVD | DVD | Thêm cách đọc bằng katakana |
| 45 | 110ばん / 110番 | ひゃくとおばん / 110番 | số điện thoại báo cảnh sát khi khẩn cấp | Viết số bằng kana |
| 45 | 119ばん / 119番 | ひゃくじゅうきゅうばん / 119番 | số điện thoại báo cháy khi khẩn cấp | Viết số bằng kana |
| 45 | 楽しみにしています / (trống) | たのしみにしています / 楽しみにしています | tôi rất mong chờ | Cột Từ vựng ghi chữ Hán, thêm cách đọc |
| 45 | ーい / －位 | い / 位 | thứ ―, vị trí thứ －, giải ― | Dấu "ー" ở đầu chỉ là chỗ điền số |
| 49 | IPSさいぼう / IPS細胞 | アイピーエスさいぼう / iPS細胞 | tế bào IPS | Thêm cách đọc chữ Latin, sửa thành "iPS" |
| 50 | おげんきで ⏎ いらっしゃいますか。 / お元気で ⏎ いらっしゃいますか。 | おげんきでいらっしゃいますか / お元気でいらっしゃいますか | Anh/chị có khỏe không ạ? (tôn kính ngữ của おげんきですか) | Câu bị xuống dòng trong ô, nối lại |

## Câu đã bỏ dấu chấm cuối

Cách đọc không được có dấu câu, nên 24 câu sau đã bỏ dấu `。` ở cuối:

| Bài | Cách đọc |
|---|---|
| 28 | おねがいがあるんですが |
| 29 | おさきにどうぞ, よかった |
| 32 | それはいけませんね |
| 34 | これでいいですか |
| 35 | これでおわりましょう |
| 36 | つかっていらっしゃるんですね |
| 37 | よかったですね, いっぴきもいません |
| 38 | いけない |
| 39 | おつかれさまでした, うかがいます |
| 40 | どうでしょうか |
| 44 | どうなさいますか, どういうふうになさいますか, みたいにしてください, これでよろしいでしょうか, おつかれさまでした |
| 45 | いじょうです |
| 46 | いまいいですか, どちらさまでしょうか |
| 48 | いいことですね, おいそがしいですか |
| 49 | よろしくおつたえください |

## Từ đã bỏ

Tên riêng và tên giả định được bỏ vì sẽ thành đáp án nhiễu kỳ lạ trong bài học. Muốn giữ từ nào
(ví dụ tên nước), cô thêm lại trong trang Quản lý nội dung.

| Bài | Từ vựng | Kanji | Nghĩa | Lý do |
|---|---|---|---|---|
| 26 | エドヤストア | (trống) | tên một cửa hàng (giả định) | Tên giả định trong giáo trình |
| 26 | ほしであきひこ | 星出彰彦 | nhà du hành vũ trụ người Nhật (1968- ) | Tên người |
| 27 | ドラえもん | (trống) | tên một nhân vật trong truyện tranh | Tên tác phẩm, nhân vật, phương tiện |
| 29 | げんじものがたり | 源氏物語 | tiểu thuyết được viết bởi Murasaki Shikibu vào thời Heian | Tên tác phẩm, nhân vật, phương tiện |
| 29 | しんじゅく | 新宿 | tên một địa điểm, nhà ga ở Tokyo | Tên địa danh |
| 31 | バリ | (trống) | Ba li (hòn đảo ở Indonesia) | Tên địa danh |
| 31 | ピカソ | (trống) | Pablo Picasso, danh họa người Tây Ban Nha (1881-1973) | Tên người |
| 31 | のぞみ | (trống) | tên của tàu Shinkansen | Tên tác phẩm, nhân vật, phương tiện |
| 31 | しんこうべ | 新神戸 | tên ga ở tỉnh Hyogo | Tên địa danh |
| 32 | ヨーロッパ | (trống) | châu Âu | Tên địa danh |
| 35 | はこね | 箱根 | một địa điểm nghỉ ngơi ở tỉnh Kanagawa | Tên địa danh |
| 35 | にっこう | 日光 | một địa điểm du lịch ở Tochigi | Tên địa danh |
| 35 | アフリカ | (trống) | châu Phi (Africa) | Tên địa danh |
| 35 | マンガミュージアム | (trống) | Bảo tàng truyện tranh quốc tế Kyoto | Tên riêng của công trình, đền chùa, bảo tàng |
| 35 | みんなのがっこう | みんなの学校 | tên trường tiếng Nhật giả định | Tên giả định trong giáo trình |
| 35 | だいこくずし | 大黒ずし | tên quán Sushi giả định | Tên giả định trong giáo trình |
| 35 | IMCパソコンきょうしつ | IMCパソコン教室 | tên trường đạo tạo chuyên môn máy tính giả định | Tên giả định trong giáo trình |
| 35 | ははのあじ | 母の味 | tiêu đề cuốn sách giả định | Tên giả định trong giáo trình |
| 35 | はる | (trống) | hiệu làm đẹp giả định | Tên giả định trong giáo trình |
| 35 | さとうしか | 佐藤歯科 | phòng nha khoa giả định | Tên giả định trong giáo trình |
| 35 | まいにちクッキング | 毎日クッキング | trường dạy nấu ăn giả định | Tên giả định trong giáo trình |
| 35 | くさつ | 草津 | một địa điểm du lịch ở tỉnh Gunma | Tên địa danh |
| 35 | しがこうげん | 志賀高原 | một công viên quốc gia ở tỉnh Nagano | Tên địa danh |
| 36 | ショパン | (trống) | Chopin, nhà soạn nhạc người Ba Lan (1810-1849) | Tên người |
| 37 | とうだいじ | 東大寺 | Chùa Todaiji | Tên riêng của công trình, đền chùa, bảo tàng |
| 37 | ポルトガル | (trống) | Bồ Đào Nha | Tên địa danh |
| 37 | サウジアラビア | (trống) | Ả-rập Xê-út (Saudi Arabia) | Tên địa danh |
| 37 | ロシア | (trống) | Nga | Tên địa danh |
| 37 | とうしょうぐう | 東照宮 | đền thờ Tokugawa Ieyasu nằm ở Nikko, tỉnh Tochigi | Tên riêng của công trình, đền chùa, bảo tàng |
| 37 | ねむりねこ | 眠り猫 | “con mèo ngủ”, tác phẩm điêu khắc của Jingoro ở Tosho-gu | Tên tác phẩm, nhân vật, phương tiện |
| 37 | ひだりじんごろう | 左甚五郎 | tên một nhà điêu khắc nỗi tiếng thời Edo (1594-1651) | Tên người |
| 38 | げんばくドーム | 原爆ドーム | nhà vòm Bom nguyên tử, một di tích | Tên riêng của công trình, đền chùa, bảo tàng |
| 38 | いずもたいしゃ | 出雲大社 | đền thờ ở thành phố Izumo, tỉnh Shimae | Tên riêng của công trình, đền chùa, bảo tàng |
| 38 | チェンマイ | (trống) | Chiềng Mai (ở Thái Lan) | Tên địa danh |
| 40 | ながさき | 長崎 | thủ phủ của tỉnh Nagasaki | Tên địa danh |
| 40 | せんだい | 仙台 | thủ phủ của tỉnh Miyagi | Tên địa danh |
| 40 | JL | (trống) | hãng hàng không Nhật Bản (Japan Airlines) | Tên công ty, cửa hàng, sản phẩm |
| 40 | とうしょうぐう | 東照宮 | tên đền thờ Tokugawa Ieyasu ở Nikko, tỉnh Tochigi | Tên riêng của công trình, đền chùa, bảo tàng |
| 41 | うらしま　たろう | 浦島　太郎 | tên của nhân vật chính trong truyện cổ tích | Tên người |
| 42 | エリーゼのために | (trống) | Dành cho Elise (tên bản nhạc) | Tên tác phẩm, nhân vật, phương tiện |
| 42 | ベートーベン | (trống) | Beethoven (1770-1827), nhà soạn nhạc người Đức | Tên người |
| 42 | こどもニュース | (trống) | Bản tin thiếu nhi (chương trình tin tức giả định) | Tên giả định trong giáo trình |
| 42 | チキンラーメン | (trống) | tên của một loại mì ăn liên | Tên công ty, cửa hàng, sản phẩm |
| 42 | 安藤百福 | 安藤百福 | nhà kinh doanh, phát minh người Nhật (1910-2007) | Tên người |
| 44 | ホテルひろしま | (trống) | tên khách sạn giả định | Tên giả định trong giáo trình |
| 49 | ―ねん―くみ | ―年―組 | lớp -, năm thứ - | Mẫu ghép "―年―組", bỏ chỗ điền số thì không còn là một từ |
| 49 | ひまわりしょうがっこう | ひまわり小学校 | tên một trường tiểu học (giả định) | Tên giả định trong giáo trình |
| 49 | マウス　ー　ヒト | (trống) | chuột ー người | Hai từ ghép bằng gạch ngang (chuột – người), không phải một từ |
| 49 | やまなかしんや | 山中伸弥 | nhà nghiên cứu y học người Nhật (1962 -) | Tên người |
| 50 | えどとうきょうはくぶつかん | 江戸東京　博物館 | bảo tàng Edo-Tokyo | Tên riêng của công trình, đền chùa, bảo tàng |
| 50 | ミュンヘン | (trống) | München (Munich) (ở Đức) | Tên địa danh |

## Nên xem thêm

Các từ này **đã được nạp**.

| Bài | Từ | Ghi chú |
|---|---|---|
| 26 | 国会議事堂, フリーマーケット | Giữ lại vì dùng được như danh từ chung. Bỏ nếu trung tâm coi là tên riêng. |
| 29 | ガラス | Nghĩa trong file là "ly thủy tinh"; thường ガラス là "kính, thủy tinh" (ly là コップ, グラス). |
| 29 | さら, ちゃわん | Đã bỏ phần "[お]" ở đầu theo quy tắc bỏ chú thích trong ngoặc vuông (tương tự そうしき, しろ, としより, みまい, みあい, れい). |
| 31 | みつけます | Nghĩa trong file là "tìm"; thường là "tìm thấy". |
| 34 | おきゃく | File ghi "おきゃく[さん]", đã bỏ さん. |
| 37 | 江戸時代, オリンピック, ワールドカップ | Giữ lại (thời kỳ, sự kiện). Bỏ nếu trung tâm coi là tên riêng. |
| 38 | おさきに | File ghi "おさきに[しつれいします]", nghĩa "tôi xin phép về trước" là của cả câu. |
| 42 | 国連 | Giữ lại (Liên Hợp Quốc). |
| 45 | めざまし | File ghi "めざまし[どけい]", đã bỏ どけい. |
