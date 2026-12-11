import {existsSync} from "node:fs";
import path from "node:path";
import type {NextConfig} from "next";

const pdf = ["vishnu-shetty-resume.pdf","series/vishnu-shetty-resume.pdf","about/vishnu-shetty-resume.pdf"]
  .find(name=>existsSync(path.join(process.cwd(),"public","portfolio",name)));
const resumeUrl = pdf ? "/portfolio/"+pdf : "";
const config:NextConfig = {
  devIndicators:false,
  poweredByHeader:false,
  experimental:{proxyClientMaxBodySize:"40mb"},
  env:{PORTFOLIO_RESUME_URL:resumeUrl},
  async redirects(){
    return resumeUrl ? [{source:"/resume",destination:resumeUrl,permanent:false}] : [];
  },
  outputFileTracingIncludes:{"/*":[".photobook/deployed-gallery.json"]},
  outputFileTracingExcludes:{
    "/*":["public/portfolio/**/*.pdf","public/portfolio/series/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp,WEBP}"],
    "next-server":["public/portfolio/**/*"]
  }
};
export default config;

