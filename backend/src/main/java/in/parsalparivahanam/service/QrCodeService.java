package in.parsalparivahanam.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import in.parsalparivahanam.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.Base64;
import java.util.Map;

@Service
public class QrCodeService {

    private final String publicBaseUrl;

    public QrCodeService(@Value("${app.tracking.public-base-url:http://localhost:5173}") String publicBaseUrl) {
        this.publicBaseUrl = publicBaseUrl;
    }

    public byte[] generateTrackingQrPng(String trackingNumber, int size) {
        try {
            String content = publicBaseUrl + "/track/" + trackingNumber;
            QRCodeWriter writer = new QRCodeWriter();
            BitMatrix matrix = writer.encode(
                    content,
                    BarcodeFormat.QR_CODE,
                    size,
                    size,
                    Map.of(EncodeHintType.MARGIN, 1)
            );
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matrix, "PNG", out);
            return out.toByteArray();
        } catch (Exception e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to generate QR code.");
        }
    }

    public String generateTrackingQrBase64(String trackingNumber) {
        byte[] png = generateTrackingQrPng(trackingNumber, 220);
        return "data:image/png;base64," + Base64.getEncoder().encodeToString(png);
    }
}
