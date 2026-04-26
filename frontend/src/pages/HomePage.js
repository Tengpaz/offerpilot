import React from 'react';

const HomePage = () => {
  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold mb-6">欢迎来到 OfferPilot</h1>
      <p className="text-lg mb-8">智能求职与招聘管理平台</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4">求职者</h2>
          <p>上传简历，智能分析，匹配岗位，追踪投递状态。</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4">招聘方</h2>
          <p>发布职位，查看候选人，高效筛选，管理招聘流程。</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4">管理员</h2>
          <p>监控平台，查看日志，管理用户与职位，确保系统稳定。</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;