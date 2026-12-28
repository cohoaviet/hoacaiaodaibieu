/* Cờ Hoa Việt — Honest Quote Composer Form (no fake backend submission) */
(function () {
  'use strict';

  document.querySelectorAll('[data-quote-form]').forEach(form => {
    const resultBox = form.querySelector('.form-result');
    const previewEl = form.querySelector('[data-quote-preview]');
    const copyBtn = form.querySelector('[data-quote-copy]');
    const mailLink = form.querySelector('[data-quote-mailto]');
    const zaloLink = form.querySelector('[data-quote-zalo]');

    function buildMessage() {
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      const product = String(fd.get('product') || '').trim();
      const qty = String(fd.get('quantity') || '').trim();
      const date = String(fd.get('neededDate') || '').trim();
      const note = String(fd.get('note') || '').trim();
      const lines = [
        'Yêu cầu tư vấn & báo giá từ website hoacaiaodaibieu.vn:',
        name ? '- Khách hàng / Đơn vị: ' + name : '',
        phone ? '- Số điện thoại liên hệ: ' + phone : '',
        product ? '- Sản phẩm quan tâm: ' + product : '',
        qty ? '- Số lượng dự kiến: ' + qty : '',
        date ? '- Ngày dự kiến cần hàng: ' + date : '',
        note ? '- Yêu cầu thêm: ' + note : ''
      ].filter(Boolean);
      return lines.join('\n');
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const msg = buildMessage();
      if (previewEl) previewEl.textContent = msg;
      if (mailLink) {
        const subject = encodeURIComponent('Yêu cầu báo giá – hoacaiaodaibieu.vn');
        mailLink.setAttribute('href', 'mailto:hoacaiaodaibieu@gmail.com?subject=' + subject + '&body=' + encodeURIComponent(msg));
      }
      if (zaloLink) {
        zaloLink.setAttribute('href', 'https://zalo.me/0975121636');
      }
      if (resultBox) {
        resultBox.classList.add('show');
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      if (window.dataLayer) {
        window.dataLayer.push({ event: 'quote_message_prepared', product: form.querySelector('[name="product"]')?.value || '' });
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = (previewEl && previewEl.textContent) || buildMessage();
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = 'Đã sao chép nội dung';
          setTimeout(() => { copyBtn.textContent = 'Sao chép nội dung'; }, 2500);
        } catch (err) {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (e2) {}
          ta.remove();
          copyBtn.textContent = 'Đã sao chép nội dung';
          setTimeout(() => { copyBtn.textContent = 'Sao chép nội dung'; }, 2500);
        }
      });
    }
  });
})();
