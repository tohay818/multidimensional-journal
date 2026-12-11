'use strict';
exports.main = async () => {
	//返回数据给客户端
	const db=uniCloud.database();
	const res=db.collection('study_records').get()
	return res
};
