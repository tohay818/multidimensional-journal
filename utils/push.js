/**
 * UniPush工具类
 */

// 获取客户端推送标识
export const getPushClientId = () => {
	return uni.getStorageSync('pushClientId');
};

// 创建本地通知
export const createLocalNotification = (options) => {
	// #ifdef APP-PLUS
	plus.push.createMessage(
		options.content,
		options.payload || {},
		{
			title: options.title || '多维账本',
			sound: options.sound !== false, // 是否播放提示音，默认true
			cover: options.cover !== false  // 是否覆盖上一条通知，默认true
		}
	);
	// #endif
};

// 清空推送消息
export const clearPushMessages = () => {
	// #ifdef APP-PLUS
	plus.push.clear();
	// #endif
};

// 设置角标数字（仅iOS支持）
export const setApplicationBadgeNumber = (number) => {
	// #ifdef APP-PLUS
	if (uni.getSystemInfoSync().platform === 'ios') {
		plus.runtime.setBadgeNumber(number);
	}
	// #endif
};

// 检查推送权限是否开启
export const checkPushPermission = () => {
	return new Promise((resolve, reject) => {
		// #ifdef APP-PLUS
		plus.push.hasPushPermission({
			success: (result) => {
				resolve(result);
			},
			fail: (error) => {
				reject(error);
			}
		});
		// #endif
		// #ifndef APP-PLUS
		resolve(false);
		// #endif
	});
};

// 请求推送权限
export const requestPushPermission = () => {
	return new Promise((resolve, reject) => {
		// #ifdef APP-PLUS
		plus.push.requestPermission({
			success: (result) => {
				resolve(result);
			},
			fail: (error) => {
				reject(error);
			}
		});
		// #endif
		// #ifndef APP-PLUS
		resolve(false);
		// #endif
	});
}; 