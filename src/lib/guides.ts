type GuideCopy = {
  title: string;
  description: string;
  intro: string;
  steps: { title: string; text: string }[];
  tips: string[];
  faqs: { question: string; answer: string }[];
};

export type Guide = { slug: string; toolSlugs: string[]; vi: GuideCopy; en: GuideCopy };

/** Bài hướng dẫn ngắn; tool đầu tiên trong `toolSlugs` là tool chính của bài. */
export const guides: Guide[] = [
  {
    slug: "compress-image-under-200kb",
    toolSlugs: ["compress-image", "crop-resize-image"],
    vi: {
      title: "Cách nén ảnh dưới 200KB để nộp hồ sơ",
      description:
        "Giảm dung lượng ảnh xuống dưới 200KB (hoặc 100KB, 500KB) để nộp hồ sơ online, vẫn đủ nét. Làm ngay trên trình duyệt, không cần cài phần mềm.",
      intro:
        "Nhiều cổng nộp hồ sơ chỉ nhận ảnh dưới một mức dung lượng nhất định, trong khi ảnh chụp bằng điện thoại thường nặng vài MB. Bạn chỉ cần đặt mức tối đa, công cụ sẽ tự chọn chất lượng phù hợp.",
      steps: [
        {
          title: "Mở công cụ Nén ảnh và tải ảnh lên",
          text: "Có thể chọn nhiều ảnh cùng lúc. Ảnh HEIC từ iPhone cũng dùng được.",
        },
        {
          title: "Chọn “Theo dung lượng”",
          text: "Bấm 200 KB, hoặc gõ đúng con số mà nơi nhận yêu cầu.",
        },
        {
          title: "Xem lại rồi tải về",
          text: "So sánh ảnh trước và sau. Nếu chữ trong ảnh bị mờ, hãy cắt bớt phần thừa rồi nén lại.",
        },
      ],
      tips: [
        "Cắt bỏ phần nền thừa trước khi nén: ảnh nhỏ hơn thì giữ được độ nét cao hơn.",
        "Đặt mức thấp hơn yêu cầu một chút, ví dụ 190KB cho giới hạn 200KB, vì mỗi nơi tính KB hơi khác nhau.",
        "Nếu nơi nhận yêu cầu cả kích thước theo pixel, hãy đổi kích thước trước rồi mới nén.",
      ],
      faqs: [
        {
          question: "Nén xuống 200KB ảnh có bị mờ không?",
          answer:
            "Với ảnh thẻ hoặc ảnh chân dung thì thường khó nhận ra. Ảnh chụp giấy tờ nhiều chữ nhỏ dễ bị ảnh hưởng hơn, nên hãy phóng to xem lại trước khi nộp.",
        },
        {
          question: "Ảnh của tôi có bị tải lên máy chủ không?",
          answer: "Không. Việc nén chạy ngay trong trình duyệt trên máy bạn.",
        },
      ],
    },
    en: {
      title: "How to compress an image under 200KB",
      description:
        "Reduce a photo to under 200KB (or 100KB, 500KB) for online applications while keeping it sharp. Works in your browser with nothing to install.",
      intro:
        "Many application portals only accept images below a certain size, while phone photos are often several megabytes. Set the maximum and the tool picks a suitable quality for you.",
      steps: [
        {
          title: "Open Compress Image and add your photo",
          text: "You can add several at once. HEIC photos from an iPhone work too.",
        },
        {
          title: "Choose “By file size”",
          text: "Pick 200 KB, or type the exact limit you were given.",
        },
        {
          title: "Check and download",
          text: "Compare before and after. If text looks blurry, crop away what you don't need and compress again.",
        },
      ],
      tips: [
        "Crop unused background first: a smaller picture keeps more detail at the same file size.",
        "Aim slightly below the limit, such as 190KB for a 200KB limit, because sites count kilobytes differently.",
        "If specific pixel dimensions are required, resize first and compress afterwards.",
      ],
      faqs: [
        {
          question: "Will the image look blurry at 200KB?",
          answer:
            "For ID photos and portraits the difference is usually hard to notice. Photos of documents with small print suffer more, so zoom in and check before submitting.",
        },
        {
          question: "Is my photo uploaded to a server?",
          answer: "No. Compression runs in your browser, on your own device.",
        },
      ],
    },
  },
  {
    slug: "make-id-photo-at-home",
    toolSlugs: ["id-photo-maker", "compress-image"],
    vi: {
      title: "Cách tự làm ảnh thẻ 3×4, 4×6 tại nhà bằng điện thoại",
      description:
        "Chụp ảnh thẻ bằng điện thoại, đổi nền trắng hoặc xanh, căn khuôn mặt và in đúng khổ 3×4, 4×6 trên giấy ảnh 10×15.",
      intro:
        "Bạn có thể tự làm ảnh thẻ từ một bức ảnh chụp bằng điện thoại. Quan trọng nhất là ảnh gốc đủ sáng và chụp thẳng mặt; phần đổi nền và cắt khổ công cụ sẽ lo.",
      steps: [
        {
          title: "Nhờ người khác chụp ảnh",
          text: "Đứng đối diện cửa sổ để sáng đều hai bên mặt, máy ảnh ngang tầm mắt, lấy đủ hai vai và chừa khoảng trống trên đầu.",
        },
        {
          title: "Tải ảnh vào công cụ Tạo ảnh thẻ",
          text: "Công cụ tự căn khung theo khuôn mặt và tách nền. Kéo khung nếu bạn muốn chỉnh thêm.",
        },
        {
          title: "Chọn khổ ảnh và màu nền",
          text: "Có sẵn các khổ 2×3, 3×4, 4×6, 3,5×4,5 cm và 2×2 inch, nền trắng, xanh hoặc màu tùy chọn.",
        },
        {
          title: "Tải ảnh hoặc tờ in",
          text: "Ảnh JPG để nộp online; tờ in PDF xếp sẵn nhiều ảnh để in ở tiệm hoặc tại nhà.",
        },
      ],
      tips: [
        "Khi in, chọn tỉ lệ 100% (Actual size). Chế độ “vừa trang” sẽ làm sai khổ ảnh.",
        "Mặc áo khác màu với nền để đường viền vai rõ hơn.",
        "Xem kỹ viền tóc sau khi đổi nền, nhất là khi tóc xõa.",
      ],
      faqs: [
        {
          question: "Ảnh tự làm có được chấp nhận không?",
          answer:
            "Tùy nơi nhận. Mỗi loại giấy tờ có quy định riêng về nền, tỉ lệ khuôn mặt, trang phục và thời điểm chụp, nên hãy đọc kỹ yêu cầu trước khi nộp.",
        },
        {
          question: "Một tờ giấy 10×15 in được mấy ảnh?",
          answer: "9 ảnh khổ 3×4 hoặc 4 ảnh khổ 4×6.",
        },
      ],
    },
    en: {
      title: "How to make an ID photo at home with your phone",
      description:
        "Take an ID photo with your phone, switch to a white or blue background, align the face, and print it at the exact size.",
      intro:
        "You can make an ID photo from an ordinary phone picture. What matters most is a well-lit, front-facing shot; the tool takes care of the background and the crop.",
      steps: [
        {
          title: "Have someone take the picture",
          text: "Face a window for even light, keep the camera at eye level, and include both shoulders with some space above your head.",
        },
        {
          title: "Open it in ID Photo Maker",
          text: "The tool aligns the frame to your face and removes the background. Drag the frame to fine-tune it.",
        },
        {
          title: "Pick a size and background",
          text: "Choose 2×3, 3×4, 4×6, 3.5×4.5 cm, or 2×2 inch, with a white, blue, or custom background.",
        },
        {
          title: "Download the photo or the print sheet",
          text: "Use the JPG for online forms, or the PDF sheet with several photos for printing.",
        },
      ],
      tips: [
        "Print at 100% (Actual size). “Fit to page” changes the photo's dimensions.",
        "Wear something that contrasts with the background so your shoulders stand out.",
        "Check the edges of your hair after the background changes, especially with loose hair.",
      ],
      faqs: [
        {
          question: "Will a homemade photo be accepted?",
          answer:
            "It depends on who receives it. Rules on background, face proportions, clothing, and how recent the photo is all vary, so read the requirements first.",
        },
        {
          question: "How many photos fit on a 10×15 cm sheet?",
          answer: "Nine 3×4 cm photos or four 4×6 cm photos.",
        },
      ],
    },
  },
  {
    slug: "scan-documents-with-phone",
    toolSlugs: ["scan-document", "ocr-pdf", "compress-pdf"],
    vi: {
      title: "Cách scan giấy tờ bằng điện thoại thành file PDF",
      description:
        "Chụp giấy tờ bằng điện thoại rồi chuyển thành PDF thẳng, rõ chữ, nhiều trang trong một file. Không cần máy scan hay cài ứng dụng.",
      intro:
        "Ảnh chụp giấy tờ thường bị nghiêng, có bóng tay và nền xám. Công cụ quét giấy tờ nắn thẳng từng trang, làm sáng nền rồi gộp tất cả thành một file PDF.",
      steps: [
        {
          title: "Đặt giấy trên nền tối",
          text: "Mặt bàn tối màu giúp nhận ra mép giấy dễ hơn. Tránh để bóng tay che lên giấy.",
        },
        {
          title: "Chụp bằng công cụ Quét giấy tờ",
          text: "Trên điện thoại, bấm “Chụp ảnh”. Nếu đã chụp sẵn, bạn chọn nhiều ảnh cùng lúc.",
        },
        {
          title: "Kiểm tra bốn góc từng trang",
          text: "Kéo góc nào bị lệch về đúng góc tờ giấy, xoay hoặc đổi thứ tự trang nếu cần.",
        },
        {
          title: "Chọn kiểu ảnh và tải PDF",
          text: "“Rõ chữ” giữ màu con dấu và chữ ký; “Đen trắng” hợp với giấy chỉ có chữ.",
        },
      ],
      tips: [
        "Chụp từ trên xuống, càng vuông góc với tờ giấy thì chữ càng đều.",
        "Cần tìm kiếm hoặc sao chép chữ trong file thì bật “Nhận dạng chữ” trước khi tải PDF.",
        "File vượt mức dung lượng cho phép thì dùng công cụ Nén PDF.",
      ],
      faqs: [
        {
          question: "Bản quét này có thay được bản sao công chứng không?",
          answer:
            "Không. Đây chỉ là bản chụp giấy tờ ở dạng PDF. Nơi nào yêu cầu bản sao chứng thực thì bạn vẫn phải làm theo quy định của nơi đó.",
        },
        {
          question: "Có giới hạn số trang không?",
          answer:
            "Không có mức cố định, nhưng quá nhiều ảnh lớn có thể làm điện thoại yếu bị chậm.",
        },
      ],
    },
    en: {
      title: "How to scan documents to PDF with your phone",
      description:
        "Turn phone photos of documents into a straight, readable, multi-page PDF. No scanner and no app to install.",
      intro:
        "Photos of documents are often tilted, shadowed, and gray. The document scanner straightens each page, brightens the paper, and combines everything into one PDF.",
      steps: [
        {
          title: "Lay the page on a dark surface",
          text: "A darker table makes the paper edges easier to find. Keep your hand's shadow off the page.",
        },
        {
          title: "Shoot with Scan Document",
          text: "On a phone, tap “Take a photo”. If you already have pictures, select them all at once.",
        },
        {
          title: "Check the four corners of each page",
          text: "Drag any corner that is off, and rotate or reorder pages if needed.",
        },
        {
          title: "Pick a look and download",
          text: "“Clear text” keeps the color of stamps and signatures; “Black & white” suits text-only pages.",
        },
      ],
      tips: [
        "Shoot from directly above: the squarer the angle, the more even the text.",
        "To search or copy the text, turn on “Recognize text” before downloading.",
        "If the file is over a size limit, use Compress PDF.",
      ],
      faqs: [
        {
          question: "Does this replace a certified copy?",
          answer:
            "No. It is only a picture of the document in PDF form. Where a certified copy is required, follow that office's rules.",
        },
        {
          question: "Is there a page limit?",
          answer:
            "There is no fixed limit, but many large photos can slow down an older phone.",
        },
      ],
    },
  },
  {
    slug: "hide-information-in-pdf",
    toolSlugs: ["redact-pdf", "protect-pdf"],
    vi: {
      title: "Cách che số CCCD, số tài khoản trong PDF trước khi gửi",
      description:
        "Bôi đen thông tin riêng tư trong PDF sao cho người nhận không thể sao chép lại nội dung bên dưới. Kèm lỗi thường gặp cần tránh.",
      intro:
        "Vẽ một ô đen đè lên chữ trong PDF chưa chắc đã an toàn: chữ bên dưới có thể vẫn còn trong file và sao chép được. Muốn che thật sự thì phải xóa hẳn nội dung đó khỏi file.",
      steps: [
        {
          title: "Mở file bằng công cụ Che thông tin PDF",
          text: "File được xử lý trên máy bạn, không gửi lên máy chủ.",
        },
        {
          title: "Để công cụ tự tìm trước",
          text: "Bấm nút tự tìm để đánh dấu email, số giấy tờ và số tài khoản trên mọi trang.",
        },
        {
          title: "Xem lại và che thêm bằng tay",
          text: "Gõ tên, địa chỉ để đánh dấu mọi chỗ xuất hiện, rồi kéo khung lên chữ ký, mã QR và những chỗ máy bỏ sót.",
        },
        {
          title: "Tải file mới và mở ra kiểm tra",
          text: "Thử tìm hoặc bôi chọn phần đã che: file mới không còn chữ nào để chọn.",
        },
      ],
      tips: [
        "Luôn gửi file mới có đuôi “-redacted”, đừng gửi nhầm file gốc.",
        "Mã QR trên giấy tờ có thể chứa thông tin cá nhân, nên che cả mã.",
        "Nếu chỉ muốn người nhận có mật khẩu mới mở được file, hãy dùng công cụ Mật khẩu PDF.",
      ],
      faqs: [
        {
          question: "Vì sao file mới không chọn được chữ?",
          answer:
            "Mỗi trang được dựng lại thành ảnh để không sót dữ liệu ẩn. Bạn có thể chạy OCR PDF để thêm lại lớp chữ cho phần còn nhìn thấy.",
        },
        {
          question: "Công cụ tự tìm có sót không?",
          answer:
            "Có thể. Nó dựa vào dạng của con số và email, không hiểu tên người hay địa chỉ, và có thể đọc sai trang scan mờ.",
        },
      ],
    },
    en: {
      title: "How to redact personal information in a PDF",
      description:
        "Black out private details in a PDF so the recipient can't copy what was underneath, and avoid the most common mistake.",
      intro:
        "Drawing a black box over text in a PDF isn't always safe: the text can still be in the file and can be copied. Real redaction removes that content from the file.",
      steps: [
        {
          title: "Open the file in Redact PDF",
          text: "It is processed on your device and not sent to a server.",
        },
        {
          title: "Let the tool search first",
          text: "Use the find button to mark emails, ID numbers, and account numbers on every page.",
        },
        {
          title: "Review and add boxes yourself",
          text: "Type names and addresses to mark every place they appear, then drag boxes over signatures, QR codes, and anything it missed.",
        },
        {
          title: "Download and check the new file",
          text: "Try selecting the hidden parts: the new file has no text left to select.",
        },
      ],
      tips: [
        "Send the new file ending in “-redacted”, not the original.",
        "QR codes on documents can contain personal details, so cover them too.",
        "If you only want to require a password to open the file, use the PDF password tool.",
      ],
      faqs: [
        {
          question: "Why can't I select text in the new file?",
          answer:
            "Each page is rebuilt as an image so no hidden data remains. You can run OCR PDF to add a text layer for what is still visible.",
        },
        {
          question: "Can the automatic search miss something?",
          answer:
            "Yes. It looks for the shape of numbers and emails, doesn't understand names or addresses, and can misread blurry scans.",
        },
      ],
    },
  },
  {
    slug: "reduce-pdf-size",
    toolSlugs: ["compress-pdf", "split-pdf", "remove-blank-pdf-pages"],
    vi: {
      title: "Cách giảm dung lượng PDF để gửi email hoặc nộp online",
      description:
        "File PDF quá nặng không gửi được? Cách nén PDF mà vẫn giữ chữ chọn được, và khi nào nên chuyển trang thành ảnh.",
      intro:
        "PDF nặng thường do ảnh nhúng bên trong, nhất là file scan. Tùy loại file mà nên chọn cách nén khác nhau.",
      steps: [
        {
          title: "Mở file bằng công cụ Nén PDF",
          text: "Dung lượng ban đầu và sau khi nén đều hiện ra để bạn so sánh.",
        },
        {
          title: "Thử “Giữ chữ” trước",
          text: "Cách này chỉ nén lại ảnh bên trong, nên chữ vẫn chọn và tìm được.",
        },
        {
          title: "Chưa đủ nhỏ thì chọn “Chuyển thành ảnh”",
          text: "Hợp với file scan. Đổi lại, chữ trong file sẽ không chọn được nữa.",
        },
      ],
      tips: [
        "Xóa trang trắng và trang không cần trước khi nén.",
        "Vẫn quá nặng thì tách thành nhiều file nhỏ rồi gửi riêng.",
        "File chỉ có chữ vốn đã nhẹ, nén thêm thường không giảm được bao nhiêu.",
      ],
      faqs: [
        {
          question: "Vì sao nén xong dung lượng gần như không đổi?",
          answer:
            "Có thể file chủ yếu là chữ, hoặc ảnh bên trong đã được nén sẵn. Khi đó hãy bỏ bớt trang hoặc tách file.",
        },
        {
          question: "Nén PDF có làm mất trang không?",
          answer: "Không. Số trang và thứ tự trang giữ nguyên.",
        },
      ],
    },
    en: {
      title: "How to reduce PDF size for email or online forms",
      description:
        "PDF too large to send? How to compress it while keeping selectable text, and when to turn pages into images instead.",
      intro:
        "Large PDFs are usually heavy because of the images inside, especially scans. The best way to shrink one depends on what it contains.",
      steps: [
        {
          title: "Open the file in Compress PDF",
          text: "You see the size before and after, so you can compare.",
        },
        {
          title: "Try keeping the text first",
          text: "This only recompresses embedded images, so text stays selectable and searchable.",
        },
        {
          title: "Still too big? Convert pages to images",
          text: "This suits scans. In exchange, the text can no longer be selected.",
        },
      ],
      tips: [
        "Remove blank and unneeded pages before compressing.",
        "If it's still too large, split it and send the parts separately.",
        "Text-only files are already small, so compressing them rarely helps much.",
      ],
      faqs: [
        {
          question: "Why did the size barely change?",
          answer:
            "The file may be mostly text, or its images may already be compressed. Remove pages or split the file instead.",
        },
        {
          question: "Does compressing remove any pages?",
          answer: "No. The number and order of pages stay the same.",
        },
      ],
    },
  },
  {
    slug: "fill-and-sign-pdf",
    toolSlugs: ["edit-pdf", "sign-pdf"],
    vi: {
      title: "Cách điền và ký file PDF không cần in ra giấy",
      description:
        "Gõ chữ tiếng Việt vào đơn PDF rồi chèn chữ ký ngay trên điện thoại hoặc máy tính, không cần in, ký tay và scan lại.",
      intro:
        "Nhận được một mẫu đơn PDF, bạn có thể điền và ký thẳng trên máy: điền chữ trước, sau đó chèn chữ ký vào file vừa điền.",
      steps: [
        {
          title: "Mở đơn bằng công cụ Điền & ghi chữ PDF",
          text: "Đơn có sẵn ô thì điền thẳng vào ô. Không có ô thì bấm vào chỗ cần viết để gõ chữ.",
        },
        {
          title: "Tải file đã điền",
          text: "Sau khi tải, bạn có thể chuyển thẳng file sang công cụ Ký PDF từ khung “Làm tiếp”.",
        },
        {
          title: "Vẽ hoặc tải chữ ký lên",
          text: "Ký bằng ngón tay, chuột, hoặc dùng ảnh chữ ký trên nền trong suốt.",
        },
        {
          title: "Đặt chữ ký và tải về",
          text: "Kéo chữ ký tới đúng vị trí trên trang rồi tải file hoàn chỉnh.",
        },
      ],
      tips: [
        "Điền chữ trước rồi mới ký, để không phải ký lại khi cần sửa nội dung.",
        "Có thể lưu chữ ký trên máy để lần sau dùng lại, nhưng đừng làm vậy trên máy dùng chung.",
        "Kiểm tra lại từng trang trước khi gửi.",
      ],
      faqs: [
        {
          question: "Chữ ký này có phải chữ ký số không?",
          answer:
            "Không. Đây là hình ảnh chữ ký được chèn vào file. Nơi nào yêu cầu chữ ký số thì bạn cần chứng thư số từ nhà cung cấp dịch vụ được cấp phép.",
        },
        {
          question: "Gõ tiếng Việt có dấu được không?",
          answer: "Được. Công cụ nhúng sẵn font có đủ dấu tiếng Việt.",
        },
      ],
    },
    en: {
      title: "How to fill in and sign a PDF without printing",
      description:
        "Type into a PDF form and add your signature on a phone or computer, with no printing, signing by hand, or scanning.",
      intro:
        "When you receive a PDF form, you can complete it on screen: fill in the text first, then add your signature to the filled file.",
      steps: [
        {
          title: "Open the form in the fill and write tool",
          text: "If it has fields, type straight into them. If not, click where you want to write.",
        },
        {
          title: "Download the filled file",
          text: "You can then send it straight to Sign PDF from the panel that appears after downloading.",
        },
        {
          title: "Draw or upload your signature",
          text: "Sign with a finger or mouse, or use a signature image with a transparent background.",
        },
        {
          title: "Place it and download",
          text: "Drag the signature to the right spot and save the finished file.",
        },
      ],
      tips: [
        "Fill in the text before signing, so you don't have to sign again after a correction.",
        "You can save your signature on your device for next time, but not on a shared computer.",
        "Check every page before sending.",
      ],
      faqs: [
        {
          question: "Is this a certificate-based digital signature?",
          answer:
            "No. It is a picture of your signature placed in the file. Where a certified digital signature is required, you need a certificate from an authorized provider.",
        },
        {
          question: "Can I type accented characters?",
          answer: "Yes. The tool embeds a font that covers Vietnamese and other accents.",
        },
      ],
    },
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((guide) => guide.slug === slug);
}
