'use strict';
const Core = require('@alicloud/pop-core');
const config = require('./config.json');

const client = new Core({
  accessKeyId: config.accessKeyId,
  accessKeySecret: config.accessKeySecret,
  endpoint: 'https://ocr-api.cn-hangzhou.aliyuncs.com',
  apiVersion: '2021-07-07'
});

exports.main = async (event, context) => {
  try {
    const { imageUrl } = event;
    
    if (!imageUrl) {
      throw new Error('图片URL不能为空');
    }
    
    // 获取临时URL
    const { fileList } = await uniCloud.getTempFileURL({
      fileList: [imageUrl]
    });
    
    console.log('临时文件URL:', fileList[0].tempFileURL);
    
    // 调用阿里云OCR
    const result = await client.request('RecognizeHandwriting', {
      Type: 'general',
      OutputFormat: 'JSON',
      Url: fileList[0].tempFileURL,
	  NeedRotate:true
    }, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
    
    // 打印完整的返回结果
    console.log('阿里云OCR返回结果:', JSON.stringify(result, null, 2));
    
    // 直接返回原始结果
    return {
      success: true,
      data: result
    };
    
  } catch (error) {
    console.error('OCR识别错误:', error);
    return {
      success: false,
      message: error.message
    };
  }
}; 