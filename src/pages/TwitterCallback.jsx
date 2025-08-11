import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import twitterService from "../services/twitterService";

const TwitterCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("processing");
  const [message, setMessage] = useState("Twitter bağlantısı işleniyor...");

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const oauthToken = searchParams.get("oauth_token");
        const oauthVerifier = searchParams.get("oauth_verifier");

        console.log("Callback parameters:", { oauthToken, oauthVerifier });

        if (!oauthToken || !oauthVerifier) {
          setStatus("error");
          setMessage("Geçersiz callback parametreleri");
          setTimeout(() => navigate("/dashboard"), 3000);
          return;
        }

        // Check if user is logged in
        const token = localStorage.getItem("token");
        if (!token) {
          setStatus("error");
          setMessage("Lütfen önce giriş yapın");
          setTimeout(() => navigate("/auth/login"), 3000);
          return;
        }

        const result = await twitterService.handleCallback(oauthToken, oauthVerifier);
        
        setStatus("success");
        setMessage(`Twitter hesabınız başarıyla bağlandı! (${result.username})`);
        
        setTimeout(() => navigate("/dashboard"), 2000);
      } catch (err) {
        console.error("Twitter callback error:", err);
        setStatus("error");
        setMessage(`Twitter bağlantısı başarısız: ${err.response?.data?.message || err.message}`);
        setTimeout(() => navigate("/dashboard"), 3000);
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      flexDirection: 'column',
      padding: '20px',
      textAlign: 'center'
    }}>
      <div>
        {status === "processing" && (
          <>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>⏳</div>
            <h2>Twitter Bağlantısı İşleniyor...</h2>
          </>
        )}
        
        {status === "success" && (
          <>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>✅</div>
            <h2>Başarılı!</h2>
          </>
        )}
        
        {status === "error" && (
          <>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>❌</div>
            <h2>Hata</h2>
          </>
        )}
        
        <p>{message}</p>
        <p style={{ fontSize: '14px', color: '#666', marginTop: '20px' }}>
          Otomatik olarak yönlendiriliyorsunuz...
        </p>
      </div>
    </div>
  );
};

export default TwitterCallback;