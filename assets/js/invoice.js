document.addEventListener("DOMContentLoaded", () => {
    const previewContainer = document.getElementById('invoice-preview');
    const previewImg = document.getElementById('generated-invoice-img');
    const btnCreate = document.getElementById('btn-step-1-create');
    const btnSave = document.getElementById('btn-step-2-save');
    const btnZalo = document.getElementById('btn-step-3-zalo');
    
    let currentImageDataUrl = null;
    let currentZaloLink = null;

    // --- HÀM KIỂM TRA ĐIỀU KIỆN THƯƠNG LƯỢNG GIAO HÀNG ---
    function checkCanThuongLuong() {
        return cart.some(item => 
            item.unit === 'gói' || // Là dịch vụ
            item.unit === 'tấn' || // Đơn vị hàng nặng (tấn)
            item.unit === 'khối' || // Đơn vị hàng nặng (khối gỗ)
            (item.unit === 'kg' && item.quantity >= 50) || // Cân nặng trên 50kg
            (item.unit === 'thước' && item.quantity >= 10) // Củi trên 10 thước
        );
    }

    // === BƯỚC 1: TẠO VÀ XEM TRƯỚC ẢNH ===
    btnCreate.addEventListener('click', () => {
        if (cart.length === 0) {
            alert("Giỏ hàng đang trống! Bạn hãy chọn mặt hàng trước nhé.");
            return;
        }

        btnCreate.textContent = "Đang tạo ảnh...";
        btnCreate.disabled = true;

        // Kiểm tra xem đơn này có cần ghi chú thương lượng không
        const canThuongLuong = checkCanThuongLuong();
        let ghiChuGiaoHang = "";
        
        if (canThuongLuong) {
            ghiChuGiaoHang = `
                <div style="background-color: #fcf4ec; border-left: 4px solid #d9534f; padding: 10px; margin-top: 15px; text-align: left;">
                    <strong style="color: #d9534f; font-size: 0.95rem;">* Ghi chú quan trọng:</strong>
                    <p style="margin: 5px 0 0 0; font-size: 0.9rem; color: #333;">Đơn hàng bao gồm dịch vụ hoặc có khối lượng lớn. Phí giao hàng/di chuyển sẽ được xưởng <strong>thương lượng và báo giá trực tiếp</strong> với quý khách.</p>
                </div>
            `;
        }

        // Tạo nội dung hóa đơn HTML
        const invoiceDiv = document.createElement('div');
        invoiceDiv.style.padding = '30px';
        invoiceDiv.style.background = '#fff';
        invoiceDiv.style.width = '600px'; 
        invoiceDiv.style.fontFamily = 'Arial, sans-serif';
        
        let pdfHtml = `
            <div style="text-align: center; border-bottom: 2px solid #2c1e16; padding-bottom: 15px; margin-bottom: 20px;">
                <h2 style="color: #2c1e16; margin: 0; text-transform: uppercase;">XƯỞNG GỖ & THAN - HÓA ĐƠN</h2>
            </div>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                <thead>
                    <tr style="background-color: #f2f2f2; color: #333;">
                        <th style="padding: 12px; border: 1px solid #ddd; text-align: left;">Tên Hàng / Dịch vụ</th>
                        <th style="padding: 12px; border: 1px solid #ddd; text-align: center;">SL</th>
                        <th style="padding: 12px; border: 1px solid #ddd; text-align: right;">Đơn Vị</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        cart.forEach(item => {
            pdfHtml += `
                <tr>
                    <td style="padding: 12px; border: 1px solid #ddd;">${item.name}</td>
                    <td style="padding: 12px; border: 1px solid #ddd; text-align: center; font-weight: bold;">${item.quantity}</td>
                    <td style="padding: 12px; border: 1px solid #ddd; text-align: right;">${item.unit}</td>
                </tr>`;
        });
        
        // Gắn thêm ghi chú vào dưới bảng nếu đủ điều kiện
        pdfHtml += `</tbody></table>
            ${ghiChuGiaoHang}
            <p style="text-align: center; font-style: italic; color: #666; margin-top: 25px;">
                Cảm ơn quý khách đã đặt hàng tại xưởng!
            </p>`;
            
        invoiceDiv.innerHTML = pdfHtml;

        // Chụp ảnh bằng html2canvas
        invoiceDiv.style.position = 'fixed';
        invoiceDiv.style.top = '-9999px';
        document.body.appendChild(invoiceDiv);

        html2canvas(invoiceDiv, { scale: 2 }).then(canvas => {
            currentImageDataUrl = canvas.toDataURL("image/jpeg", 0.9);
            previewImg.src = currentImageDataUrl;
            previewContainer.style.display = 'block';

            btnCreate.style.display = 'none';
            btnSave.style.display = 'block';

            document.body.removeChild(invoiceDiv);
        }).catch(err => {
            console.error("Lỗi tạo ảnh:", err);
            alert("Có lỗi khi tạo ảnh hóa đơn. Vui lòng thử lại.");
            btnCreate.textContent = "Tạo Hóa Đơn (Ảnh)";
            btnCreate.disabled = false;
        });

        // Chuẩn bị link Zalo tương ứng
        prepareZaloLink(canThuongLuong);
    });

    // === BƯỚC 2: LƯU ẢNH VỀ MÁY ===
    btnSave.addEventListener('click', () => {
        if (!currentImageDataUrl) return;

        const link = document.createElement('a');
        link.href = currentImageDataUrl;
        link.download = 'Hoa_Don_XMB_Ba_Toi.jpg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        btnSave.style.display = 'none';
        btnZalo.style.display = 'block';
    });

    // === BƯỚC 3: ĐI ĐẾN ZALO ===
    btnZalo.addEventListener('click', () => {
        if (currentZaloLink) {
            window.open(currentZaloLink, '_blank');
            resetCartProcess();
        }
    });

    // Hàm chuẩn bị nội dung tin nhắn Zalo
    function prepareZaloLink(canThuongLuong) {
        let zaloMessage = "🪵 ĐƠN ĐẶT HÀNG MỚI 🪵\n";
        zaloMessage += "Con gửi chú hình ảnh hóa đơn đặt hàng ạ (xem ảnh đính kèm).\n";
        
        // Thêm lời nhắc nhở cho ba bạn trong Zalo
        if (canThuongLuong) {
            zaloMessage += "\n LƯU Ý CHO CHÚ: Đơn này có số lượng lớn hoặc là gói dịch vụ, chú nhớ thương lượng phí vận chuyển/đi lại với con nhé!\n";
        }

        zaloMessage += "\nThông tin người nhận:\n- Tên: \n- SĐT: \n- Địa chỉ: ";

        // --- QUAN TRỌNG: ĐIỀN SỐ ĐIỆN THOẠI BA BẠN VÀO ĐÂY ---
        const zaloPhone = "84364876516"; 
        const encodedMessage = encodeURIComponent(zaloMessage);
        currentZaloLink = `https://zalo.me/${zaloPhone}?text=${encodedMessage}`;
    }

    // Hàm reset giỏ hàng
    function resetCartProcess() {
        cart = [];
        renderCart();
        toggleCart(); 

        previewContainer.style.display = 'none';
        previewImg.src = "";
        btnZalo.style.display = 'none';
        btnSave.style.display = 'none';
        btnCreate.style.display = 'block';
        btnCreate.textContent = "Tạo Hóa Đơn (Ảnh)";
        btnCreate.disabled = false;
        currentImageDataUrl = null;
    }
});