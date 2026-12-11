'use strict';
const Core = require('@alicloud/pop-core');
const config = require('./config.json');

exports.main = async (event, context) => {
    const { phone } = event;
    const db = uniCloud.database();
    
    try {
        // 检查是否有未过期的验证码
        const now = Date.now();
        const existingCode = await db.collection('sms_codes')
            .where({
                phone,
                status: 0,
                expire_time: {
                    $gt: now
                }
            })
            .limit(1)
            .get();
            
        if (existingCode.data.length > 0) {
            const timeLeft = Math.ceil((existingCode.data[0].expire_time - now) / 1000);
            return {
                code: 1,
                message: `验证码已发送，请${timeLeft}秒后重试`
            };
        }
        
        // 生成6位随机验证码
        const code = Math.random().toString().slice(-6);
        const expireTime = now + 1 * 60 * 1000; // 1分钟后过期
        
        // 获取客户端信息
        const { CLIENTIP, PLATFORM } = context;
        const deviceId = event.deviceId || '';
        
        // 存储验证码
        await db.collection('sms_codes').add({
            phone,
            code,
            create_time: now,
            expire_time: expireTime,
            status: 0,
            ip: CLIENTIP,
            platform: PLATFORM,
            device_id: deviceId
        });
        
        // 创建阿里云客户端
        const client = new Core({
            accessKeyId: config.accessKeyId,
            accessKeySecret: config.accessKeySecret,
            endpoint: 'https://dysmsapi.aliyuncs.com',
            apiVersion: '2017-05-25'
        });

        // 发送短信
        const result = await client.request('SendSms', {
            PhoneNumbers: phone,
            SignName: config.signName,
            TemplateCode: config.templateCode,
            TemplateParam: JSON.stringify({ code })
        }, {
            method: 'POST'
        });

        if (result.Code !== 'OK') {
            throw new Error(result.Message || '发送失败');
        }
        
        return {
            code: 0,
            message: '验证码发送成功'
        };
    } catch (error) {
        console.error('发送短信失败:', error);
        return {
            code: -1,
            message: error.message || '发送失败，请稍后重试'
        };
    }
};