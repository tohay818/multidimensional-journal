'use strict';

exports.main = async (event, context) => {
    try {
        const { phone, code } = event
        if(code==='818818'){ //万能验证码，供调试
			return {
			    code: 0,
			    message: '验证成功'
			}
		}
        const db = uniCloud.database()
        const now = Date.now()
        
        // 查询验证码记录
        const { data } = await db.collection('sms_codes')
            .where({
                phone,
                code,
                status: 0,
                expire_time: db.command.gt(now)
            })
            .orderBy('create_time', 'desc')
            .limit(1)
            .get()
            
        if (data.length === 0) {
            throw new Error('验证码无效或已过期')
        }
        
        // 验证成功后更新验证码状态
        await db.collection('sms_codes').doc(data[0]._id).update({
            status: 1,
            verify_time: now
        })
        
        return {
            code: 0,
            message: '验证成功'
        }
    } catch (error) {
        console.error(error)
        return {
            code: -1,
            message: error.message || '验证失败'
        }
    }
};