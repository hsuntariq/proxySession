const express = require( "express" );
const { createProxyMiddleware } = require( "http-proxy-middleware" );
const cors = require( "cors" );

const app = express();

// Enable CORS for the frontend
app.use(
  cors( {
    origin: "http://127.0.0.1:5500",
    credentials: true
  } )
);

// Proxy API requests to pnytraining.com
app.use(
  "/api",
  createProxyMiddleware( {
    target: "https://pnytraining.com",
    changeOrigin: true,
    pathRewrite: { "^/api": "" },
    onProxyReq: ( proxyReq, req, res ) => {
      // Forward critical headers to mimic browser behavior
      proxyReq.setHeader( "User-Agent", req.get( "User-Agent" ) || "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36" );
      proxyReq.setHeader( "Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8" );
      proxyReq.setHeader( "Accept-Language", req.get( "Accept-Language" ) || "en-US,en;q=0.9" );
      proxyReq.setHeader( "Origin", "https://pnytraining.com" );
      console.log( "📤 Proxying request:", req.method, req.url, "Headers:", req.headers );
    },
    onProxyRes: ( proxyRes, req, res ) => {
      // Log response details
      console.log( "📥 Proxy response:", proxyRes.statusCode, proxyRes.headers );
      // Rewrite redirect Location header to use proxy
      if ( proxyRes.headers["location"] ) {
        proxyRes.headers["location"] = proxyRes.headers["location"].replace( "https://pnytraining.com", "http://localhost:5000/api" );
        console.log( "🔗 Rewriting Location header to:", proxyRes.headers["location"] );
      }
    },
    onError: ( err, req, res ) => {
      console.error( "❌ Proxy error:", err );
      res.status( 500 ).send( "Proxy error" );
    }
  } )
);

const PORT = 5000;
app.listen( PORT, () => {
  console.log( `✅ Proxy running at http://localhost:${PORT}` );
} );