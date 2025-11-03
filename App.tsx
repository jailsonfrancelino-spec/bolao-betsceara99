import React, { useState, useContext, createContext, useMemo, useCallback, useEffect } from 'react';
import type { User, Admin, Match, CurrentUser, AppConfig, Bet, Seller } from './types';
import { Outcome } from './types';

// --- MOCK DATA & INITIAL CONFIG ---
const MOCK_USERS: User[] = [
  { id: 'user1', name: 'Ana Silva', username: 'anasilva', phone: '111', password: '123', pixKey: 'ana@pix.com', balance: 50, bets: [] },
  { id: 'user2', name: 'Bruno Costa', username: 'brunocosta', phone: '222', password: '123', pixKey: 'bruno@pix.com', balance: 20, bets: [], sellerId: 'seller1' },
  { id: 'user3', name: 'Carlos Dias', username: 'carlosdias', phone: '333', password: '123', pixKey: 'carlos@pix.com', balance: 100, bets: [] },
  { id: 'user4', name: 'Daniela Souza', username: 'danisouza', phone: '444', password: '123', pixKey: 'daniela@pix.com', balance: 0, bets: [], sellerId: 'seller1' },
];

const MOCK_ADMIN: Admin = { id: 'admin1', name: 'Admin' };

const MOCK_SELLERS: Seller[] = [
    { id: 'seller1', name: 'Vendedor Um', username: 'vendedor1', password: '123', balance: 0 },
];

const MOCK_MATCHES: Match[] = [
  { id: 'match1', homeTeam: 'Flamengo', awayTeam: 'Palmeiras', matchDate: '2024-08-10T19:00', result: Outcome.PENDING },
  { id: 'match2', homeTeam: 'Corinthians', awayTeam: 'São Paulo', matchDate: '2024-08-10T21:00', result: Outcome.PENDING },
  { id: 'match3', homeTeam: 'Grêmio', awayTeam: 'Internacional', matchDate: '2024-08-11T16:00', result: Outcome.PENDING },
  { id: 'match4', homeTeam: 'Atlético-MG', awayTeam: 'Cruzeiro', matchDate: '2024-08-11T16:00', result: Outcome.PENDING },
];

const INITIAL_APP_CONFIG: AppConfig = {
    adminPercentage: 0.15,
    sellerPercentage: 0.10,
    pointsPerCorrectPrediction: 3,
    betFee: 5.00,
};

// --- ICONS ---
const TrophyIcon: React.FC<{className?: string}> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
);

const CheckIcon: React.FC<{className?: string}> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
  </svg>
);

const XIcon: React.FC<{className?: string}> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const WalletIcon: React.FC<{className?: string}> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const BellIcon: React.FC<{className?: string}> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);


// --- APP CONTEXT ---
interface AppContextType {
  currentUser: CurrentUser;
  users: User[];
  matches: Match[];
  sellers: Seller[];
  config: AppConfig;
  teamLogos: { [key: string]: string };
  login: (identifier: string, password: string, remember?: boolean) => boolean;
  logout: () => void;
  registerUser: (data: Omit<User, 'id' | 'bets' | 'balance' | 'sellerId'>, sellerUsername?: string) => void;
  placeBet: (predictions: { [matchId: string]: Outcome }) => boolean;
  updateMatchResult: (matchId: string, result: Outcome) => void;
  updateConfig: (newConfig: Partial<AppConfig>) => void;
  addMatch: (newMatch: Omit<Match, 'id' | 'result'>) => void;
  updateUserPassword: (userId: string, newPassword: string) => void;
  updateUser: (userId: string, data: Partial<Omit<User, 'id' | 'password' | 'bets' | 'balance'>>) => void;
  deleteUser: (userId: string) => void;
  addBalance: (userId: string, amount: number) => void;
  updateTeamLogo: (teamName: string, logoUrl: string) => void;
  addSeller: (data: Omit<Seller, 'id' | 'balance'>) => void;
  deleteSeller: (sellerId: string) => void;
  addSellerBalance: (sellerId: string, amount: number) => void;
  notificationPermission: NotificationPermission;
  requestNotificationPermission: () => void;
  sendNotification: (title: string, options?: NotificationOptions) => void;
}

const AppContext = createContext<AppContextType | null>(null);

const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};

// --- COMPONENTS & DATA ---

const BRAZILIAN_TEAMS = {
    serieA: [
        { name: 'Athletico-PR', logo: 'https://s.sde.globo.com/media/organizations/2019/09/09/athletico-pr.svg' },
        { name: 'Atlético-GO', logo: 'https://s.sde.globo.com/media/organizations/2020/01/01/atletico-go-2020.svg' },
        { name: 'Atlético-MG', logo: 'https://s.sde.globo.com/media/organizations/2018/03/10/atletico-mg.svg' },
        { name: 'Bahia', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/bahia.svg' },
        { name: 'Botafogo', logo: 'https://s.sde.globo.com/media/organizations/2019/02/04/botafogo-svg.svg' },
        { name: 'Bragantino', logo: 'https://s.sde.globo.com/media/organizations/2020/01/01/red-bull-bragantino-2020.svg' },
        { name: 'Corinthians', logo: 'https://s.sde.globo.com/media/organizations/2019/09/30/corinthians.svg' },
        { name: 'Criciúma', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/criciuma.svg' },
        { name: 'Cruzeiro', logo: 'https://s.sde.globo.com/media/organizations/2021/02/12/cruzeiro.svg' },
        { name: 'Cuiabá', logo: 'https://s.sde.globo.com/media/organizations/2018/12/23/cuiaba.svg' },
        { name: 'Flamengo', logo: 'https://s.sde.globo.com/media/organizations/2019/02/10/flamengo.svg' },
        { name: 'Fluminense', logo: 'https://s.sde.globo.com/media/organizations/2019/09/24/fluminense.svg' },
        { name: 'Fortaleza', logo: 'https://s.sde.globo.com/media/organizations/2021/09/19/fortaleza.svg' },
        { name: 'Grêmio', logo: 'https://s.sde.globo.com/media/organizations/2019/09/24/gremio.svg' },
        { name: 'Internacional', logo: 'https://s.sde.globo.com/media/organizations/2019/09/24/internacional.svg' },
        { name: 'Juventude', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/juventude.svg' },
        { name: 'Palmeiras', logo: 'https://s.sde.globo.com/media/organizations/2019/09/30/palmeiras.svg' },
        { name: 'São Paulo', logo: 'https://s.sde.globo.com/media/organizations/2020/07/02/sao-paulo.svg' },
        { name: 'Vasco da Gama', logo: 'https://s.sde.globo.com/media/organizations/2021/01/29/vasco.svg' },
        { name: 'Vitória', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/vitoria.svg' },
    ],
    serieB: [
        { name: 'Amazonas', logo: 'https://s.sde.globo.com/media/organizations/2023/03/30/Amazonas_Futebol_Clube.svg' },
        { name: 'América-MG', logo: 'https://s.sde.globo.com/media/organizations/2018/03/10/america-mg.svg' },
        { name: 'Avaí', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/avai.svg' },
        { name: 'Botafogo-SP', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/botafogo-sp.svg' },
        { name: 'Brusque', logo: 'https://s.sde.globo.com/media/organizations/2020/03/04/brusque-2020.svg' },
        { name: 'Ceará', logo: 'https://s.sde.globo.com/media/organizations/2019/10/10/ceara.svg' },
        { name: 'Chapecoense', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/chapecoense.svg' },
        { name: 'Coritiba', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/coritiba.svg' },
        { name: 'CRB', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/crb.svg' },
        { name: 'Goiás', logo: 'https://s.sde.globo.com/media/organizations/2019/05/01/goias.svg' },
        { name: 'Guarani', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/guarani.svg' },
        { name: 'Ituano', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/ituano.svg' },
        { name: 'Mirassol', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/mirassol.svg' },
        { name: 'Novorizontino', logo: 'https://s.sde.globo.com/media/organizations/2021/02/13/Gremio_Novorizontino.svg' },
        { name: 'Operário-PR', logo: 'https://s.sde.globo.com/media/organizations/2018/03/29/operario-pr.svg' },
        { name: 'Paysandu', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/paysandu.svg' },
        { name: 'Ponte Preta', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/ponte-preta.svg' },
        { name: 'Santos', logo: 'https://s.sde.globo.com/media/organizations/2019/09/30/santos.svg' },
        { name: 'Sport', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/sport.svg' },
        { name: 'Vila Nova', logo: 'https://s.sde.globo.com/media/organizations/2018/03/11/vila-nova.svg' },
    ]
};

const allTeams = [...BRAZILIAN_TEAMS.serieA, ...BRAZILIAN_TEAMS.serieB];

const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<CurrentUser>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [matches, setMatches] = useState<Match[]>(MOCK_MATCHES);
  const [sellers, setSellers] = useState<Seller[]>(MOCK_SELLERS);
  const [config, setConfig] = useState<AppConfig>(INITIAL_APP_CONFIG);
  const [teamLogos, setTeamLogos] = useState<{ [key: string]: string }>({});
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    const defaultLogos = allTeams.reduce((acc, team) => {
        if (team.logo) acc[team.name] = team.logo;
        return acc;
    }, {} as { [key: string]: string });

    const customLogos = JSON.parse(localStorage.getItem('customTeamLogos') || '{}');
    setTeamLogos({ ...defaultLogos, ...customLogos });
  }, []);
  
  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (!('Notification' in window)) {
        alert('Este navegador não suporta notificações no desktop.');
        return;
    }
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
  }, []);

  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (notificationPermission === 'granted') {
        const notificationOptions = {
            body: options?.body,
            icon: 'https://www.bolanarede.com.br/wp-content/uploads/2021/05/logo-bola-na-rede.png',
            ...options
        };
        new Notification(title, notificationOptions);
    }
  }, [notificationPermission]);
  
  const login = (identifier: string, password: string, remember: boolean = false): boolean => {
    const handleSuccess = (userIdentifier: string) => {
        if (remember) {
            localStorage.setItem('rememberedUser', userIdentifier);
        } else {
            localStorage.removeItem('rememberedUser');
        }
    };
    
    if (identifier === 'jailsonadmin' && password === '201212') {
        setCurrentUser({ ...MOCK_ADMIN, role: 'admin' });
        handleSuccess(identifier);
        return true;
    }

    const seller = sellers.find(s => s.username === identifier && s.password === password);
    if (seller) {
        setCurrentUser({ ...seller, role: 'seller' });
        handleSuccess(identifier);
        return true;
    }

    const normalizedIdentifier = identifier.replace(/\D/g, '');
    const user = users.find(u => 
        ((u.phone === normalizedIdentifier && normalizedIdentifier) || u.username === identifier) && u.password === password
    );
    
    if (user) {
        setCurrentUser({ ...user, role: 'user' });
        handleSuccess(identifier);
        return true;
    }
    return false;
  };
    
  const logout = () => setCurrentUser(null);
  
  const registerUser = (data: Omit<User, 'id' | 'bets' | 'balance' | 'sellerId'>, sellerUsername?: string) => {
    const seller = sellers.find(s => s.username.toLowerCase() === sellerUsername?.toLowerCase());
    const normalizedPhone = data.phone.replace(/\D/g, '');
    const newUser: User = {
        id: `user${Date.now()}`,
        ...data,
        phone: normalizedPhone,
        bets: [],
        balance: 0,
        ...(seller && { sellerId: seller.id }),
    };
    setUsers(prevUsers => [...prevUsers, newUser]);
    setCurrentUser({ ...newUser, role: 'user' });
  };
  
  const placeBet = (predictions: { [matchId: string]: Outcome }): boolean => {
    if (currentUser?.role !== 'user') return false;
  
    const ticketCost = config.betFee;
    const user = users.find(u => u.id === currentUser.id);
  
    if (!user || user.balance < ticketCost) {
      alert("Saldo insuficiente!");
      return false;
    }
  
    const newBet: Bet = {
      id: `bet${Date.now()}`,
      predictions,
      score: 0,
    };
  
    const updatedUser: User = {
      ...user,
      balance: user.balance - ticketCost,
      bets: [...user.bets, newBet],
    };
  
    setUsers(prevUsers => prevUsers.map(u => (u.id === user.id ? updatedUser : u)));
    setCurrentUser({ ...updatedUser, role: 'user' });
    return true;
  };

  const updateMatchResult = (matchId: string, result: Outcome) => {
    setMatches(prevMatches => {
        const newMatches = prevMatches.map(match =>
            match.id === matchId ? { ...match, result } : match
        );

        setUsers(prevUsers => 
            prevUsers.map(user => {
                const updatedBets = user.bets.map(bet => {
                    let score = 0;
                    newMatches.forEach(match => {
                        if (match.result !== Outcome.PENDING && bet.predictions[match.id] === match.result) {
                            score += config.pointsPerCorrectPrediction;
                        }
                    });
                    return { ...bet, score };
                });
                return { ...user, bets: updatedBets };
            })
        );
        
        const updatedMatch = newMatches.find(m => m.id === matchId);
        if (updatedMatch && result !== Outcome.PENDING) {
            sendNotification(
                'Resultado da Partida Atualizado!',
                { body: `O resultado de ${updatedMatch.homeTeam} vs ${updatedMatch.awayTeam} foi definido. Confira a classificação!` }
            );
        }

        return newMatches;
    });
  };

  const updateConfig = (newConfig: Partial<AppConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  };

  const addMatch = (newMatch: Omit<Match, 'id' | 'result'>) => {
    const matchToAdd: Match = {
        id: `match${Date.now()}`,
        result: Outcome.PENDING,
        ...newMatch
    };
    setMatches(prev => [...prev, matchToAdd]);
  };
  
  const updateUserPassword = (userId: string, newPassword: string) => {
    setUsers(prevUsers => 
      prevUsers.map(user => 
        user.id === userId ? { ...user, password: newPassword } : user
      )
    );
  };

  const updateUser = (userId: string, data: Partial<Omit<User, 'id' | 'password' | 'bets' | 'balance'>>) => {
      setUsers(prev => prev.map(user =>
          user.id === userId ? { ...user, ...data } : user
      ));
  };
  
  const addBalance = (userId: string, amount: number) => {
    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.id === userId ? { ...user, balance: user.balance + amount } : user
      )
    );
  };

  const deleteUser = (userId: string) => {
      setUsers(prev => prev.filter(user => user.id !== userId));
  };
  
  const addSeller = (data: Omit<Seller, 'id' | 'balance'>) => {
      const newSeller: Seller = {
          id: `seller${Date.now()}`,
          balance: 0,
          ...data
      };
      setSellers(prev => [...prev, newSeller]);
  };
  
  const deleteSeller = (sellerId: string) => {
      setSellers(prev => prev.filter(s => s.id !== sellerId));
      setUsers(prev => prev.map(u => u.sellerId === sellerId ? { ...u, sellerId: undefined } : u));
  };

  const addSellerBalance = (sellerId: string, amount: number) => {
    setSellers(prevSellers =>
      prevSellers.map(seller =>
        seller.id === sellerId ? { ...seller, balance: seller.balance + amount } : seller
      )
    );
  };

  const updateTeamLogo = (teamName: string, logoUrl: string) => {
    setTeamLogos(prev => {
        const newLogos = { ...prev, [teamName]: logoUrl };
        const customLogos = JSON.parse(localStorage.getItem('customTeamLogos') || '{}');
        customLogos[teamName] = logoUrl;
        localStorage.setItem('customTeamLogos', JSON.stringify(customLogos));
        return newLogos;
    });
  };

  const value = {
    currentUser,
    users,
    matches,
    config,
    teamLogos,
    sellers,
    login,
    logout,
    registerUser,
    placeBet,
    updateMatchResult,
    updateConfig,
    addMatch,
    updateUserPassword,
    updateUser,
    deleteUser,
    addBalance,
    updateTeamLogo,
    addSeller,
    deleteSeller,
    addSellerBalance,
    notificationPermission,
    requestNotificationPermission,
    sendNotification,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};


const TeamLogo: React.FC<{ teamName: string; size?: 'small' | 'medium' }> = ({ teamName, size = 'medium' }) => {
    const { teamLogos } = useAppContext();
    const logoUrl = teamLogos[teamName];
    const fallbackUrl = `https://avatar.vercel.app/${teamName.replace(/\s+/g, '')}.svg?text=${teamName.charAt(0)}`;
    const sizeClass = size === 'medium' ? "w-12 h-12 md:w-16 md:h-16" : "w-8 h-8";
    
    return (
        <img 
            src={logoUrl || fallbackUrl} 
            alt={`${teamName} logo`} 
            className={`${sizeClass} rounded-full bg-gray-700 object-contain p-1`}
        />
    );
};

const PrizePool: React.FC = () => {
    const { users, config } = useAppContext();
    const totalBets = users.reduce((acc, user) => acc + user.bets.length, 0);
    const totalPool = totalBets * config.betFee;

    const totalSellerCommission = users.reduce((acc, user) => {
        if (user.sellerId) {
            const sellerCommissionForUser = user.bets.length * config.betFee * config.sellerPercentage;
            return acc + sellerCommissionForUser;
        }
        return acc;
    }, 0);
    
    const poolAfterSellerCut = totalPool - totalSellerCommission;
    const adminCut = poolAfterSellerCut * config.adminPercentage;
    const winnerPrize = poolAfterSellerCut - adminCut;

    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg text-center">
            <h2 className="text-xl font-bold text-yellow-400 mb-2">Premiação da Rodada</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                    <p className="text-gray-400 text-sm">Total Arrecadado</p>
                    <p className="text-2xl font-semibold text-white">R$ {totalPool.toFixed(2)}</p>
                </div>
                <div>
                    <p className="text-gray-400 text-sm">Comissão Vendedores</p>
                    <p className="text-2xl font-semibold text-orange-400">- R$ {totalSellerCommission.toFixed(2)}</p>
                </div>
                <div>
                    <p className="text-gray-400 text-sm">Taxa ADM ({config.adminPercentage * 100}%)</p>
                    <p className="text-2xl font-semibold text-red-500">- R$ {adminCut.toFixed(2)}</p>
                </div>
                <div>
                    <p className="text-gray-400 text-sm">Prêmio do Vencedor</p>
                    <p className="text-2xl font-bold text-green-400">R$ {winnerPrize.toFixed(2)}</p>
                </div>
            </div>
        </div>
    );
};

const Header: React.FC = () => {
    const { currentUser, logout, notificationPermission, requestNotificationPermission } = useAppContext();

    const getBellIcon = () => {
        switch(notificationPermission) {
            case 'granted':
                return <button onClick={requestNotificationPermission} title="Notificações ativadas" className="text-yellow-400 hover:text-yellow-300 transition-colors"><BellIcon /></button>;
            case 'denied':
                return <button title="Notificações bloqueadas pelo navegador" className="text-red-500 cursor-not-allowed opacity-50"><BellIcon /></button>;
            default:
                return <button onClick={requestNotificationPermission} title="Clique para ativar notificações" className="text-gray-400 hover:text-white transition-colors"><BellIcon /></button>;
        }
    }

    return (
        <header className="bg-gray-900/80 backdrop-blur-sm p-4 sticky top-0 z-10">
            <div className="container mx-auto flex justify-between items-center">
                <div className="text-2xl font-bold text-yellow-400">Bolão BetsCeara99</div>
                {currentUser && (
                    <div className="flex items-center gap-4">
                        {getBellIcon()}
                        {currentUser.role !== 'admin' && (
                            <div className="flex items-center gap-2 bg-gray-700/50 px-3 py-1 rounded-full">
                                <WalletIcon className="w-5 h-5 text-green-400" />
                                <span className="font-semibold text-white">R$ {(currentUser as User | Seller).balance.toFixed(2)}</span>
                            </div>
                        )}
                        <span className="hidden sm:inline text-gray-300">Olá, <span className="font-semibold text-white">{currentUser.name}</span></span>
                        <button onClick={logout} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                            Sair
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
};

const InputField: React.FC<{id: string, label: string, type: string, value: string | number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, placeholder?: string, step?: string}> = ({ id, label, type, value, onChange, placeholder, step }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 text-left mb-2">{label}</label>
        <input
            id={id}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            step={step}
            required
            className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500"
        />
    </div>
);

const AuthScreen: React.FC = () => {
    const { login, registerUser } = useAppContext();
    const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
    
    const [loginIdentifier, setLoginIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [phone, setPhone] = useState('');
    const [pixKey, setPixKey] = useState('');
    const [registerPassword, setRegisterPassword] = useState('');
    const [sellerUsername, setSellerUsername] = useState('');
    
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const rememberedIdentifier = localStorage.getItem('rememberedUser');
        if (rememberedIdentifier) {
            setLoginIdentifier(rememberedIdentifier);
            setRememberMe(true);
        }
    }, []);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        const success = login(loginIdentifier, password, rememberMe);
        if (!success) {
            setError('Login ou senha inválidos.');
        }
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!name || !username || !phone || !pixKey || !registerPassword) {
            setError('Por favor, preencha todos os campos.');
            return;
        }
        registerUser({ name, username, phone, pixKey, password: registerPassword }, sellerUsername);
    };

    const resetForm = () => {
        setLoginIdentifier('');
        setPassword('');
        setName('');
        setUsername('');
        setPhone('');
        setPixKey('');
        setRegisterPassword('');
        setSellerUsername('');
        setError(null);
    };

    const switchMode = (mode: 'login' | 'register') => {
        setAuthMode(mode);
        resetForm();
    };

    return (
        <div className="max-w-md mx-auto mt-10 bg-gray-800 p-8 rounded-xl shadow-lg">
             <div className="text-center mb-8">
                <h1 className="text-4xl font-bold text-yellow-400">Bolão BetsCeara99</h1>
             </div>

            {authMode === 'login' ? (
                 <div>
                    <h2 className="text-2xl font-bold text-center text-white mb-6">Entrar na sua conta</h2>
                    <form onSubmit={handleLogin} className="space-y-6">
                        <InputField id="login" label="Login (Usuário ou Telefone)" type="text" value={loginIdentifier} onChange={e => setLoginIdentifier(e.target.value)} placeholder="Seu usuário ou telefone" />
                        <InputField id="password" label="Senha" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
                        
                        <div className="flex items-center">
                            <input
                                id="remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="h-4 w-4 rounded border-gray-600 bg-gray-700 text-yellow-500 focus:ring-yellow-600 cursor-pointer"
                            />
                            <label htmlFor="remember-me" className="ml-3 block text-sm text-gray-300 cursor-pointer">
                                Salvar login
                            </label>
                        </div>
                        
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                        
                        <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400">
                            Entrar
                        </button>
                    </form>
                    <p className="mt-6 text-center text-sm text-gray-400">
                        Não tem uma conta?{' '}
                        <button onClick={() => switchMode('register')} className="font-medium text-yellow-400 hover:text-yellow-500">
                            Cadastre-se
                        </button>
                    </p>
                </div>
            ) : (
                <div>
                    <h2 className="text-2xl font-bold text-center text-white mb-6">Criar nova conta</h2>
                    <form onSubmit={handleRegister} className="space-y-4">
                        <InputField id="name" label="Nome Completo" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome completo" />
                        <InputField id="username" label="Nome de Usuário" type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="crie um nome de usuário" />
                        <InputField id="phone-register" label="Telefone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="(XX) XXXXX-XXXX" />
                        <InputField id="pixKey" label="Chave PIX" type="text" value={pixKey} onChange={e => setPixKey(e.target.value)} placeholder="Sua chave PIX" />
                        <InputField id="password-register" label="Senha" type="password" value={registerPassword} onChange={e => setRegisterPassword(e.target.value)} placeholder="Crie uma senha" />
                        <div>
                            <label htmlFor="sellerUsername" className="block text-sm font-medium text-gray-300 text-left mb-2">Código do Vendedor (Opcional)</label>
                            <input
                                id="sellerUsername"
                                type="text"
                                value={sellerUsername}
                                onChange={e => setSellerUsername(e.target.value)}
                                placeholder="Usuário do vendedor que indicou"
                                className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                        </div>
                        
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                        
                        <div className="flex flex-col sm:flex-row gap-4 pt-2">
                           <button
                                type="button"
                                onClick={() => switchMode('login')}
                                className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
                            >
                                Voltar
                            </button>
                            <button
                                type="submit"
                                className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400"
                            >
                                Cadastrar
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

const UserDashboard: React.FC = () => {
  const { currentUser, matches, config, placeBet } = useAppContext();
  const user = currentUser as User;
  
  const [showBuyBalanceModal, setShowBuyBalanceModal] = useState(false);
  const [pendingPredictions, setPendingPredictions] = useState<{ [matchId: string]: Outcome }>({});
  const [betPlaced, setBetPlaced] = useState(false);

  const handlePredictionChange = (matchId: string, predictedOutcome: Outcome) => {
      setPendingPredictions(prev => ({
          ...prev,
          [matchId]: predictedOutcome,
      }));
  };

  const handleConfirm = () => {
    if (placeBet(pendingPredictions)) {
        setBetPlaced(true);
        setPendingPredictions({});
        setTimeout(() => setBetPlaced(false), 3000);
    }
  };

  const ticketCost = config.betFee;
  const hasSufficientBalance = user.balance >= ticketCost;
  const allPredictionsMade = matches.length > 0 && Object.keys(pendingPredictions).length === matches.length;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', { weekday: 'short', hour: '2-digit', minute: '2-digit' }).replace('.',',');
  };

  return (
      <div className="space-y-8">
          <PrizePool />
          
          <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Faça seu Bilhete</h2>
                <button 
                    onClick={() => setShowBuyBalanceModal(true)}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-2"
                >
                    <WalletIcon className="w-5 h-5"/>
                    Comprar Saldo
                </button>
              </div>

              <p className="text-gray-400 mb-4">Valor da Aposta: R$ {ticketCost.toFixed(2)}. Selecione um resultado para cada partida.</p>

              <div className="space-y-4">
                  {matches.map((match) => (
                      <PredictionCard 
                          key={match.id} 
                          match={match} 
                          userPrediction={pendingPredictions[match.id]} 
                          onPredict={handlePredictionChange}
                          formattedDate={formatDate(match.matchDate)}
                      />
                  ))}
              </div>

              <div className="mt-8">
                  {!hasSufficientBalance && <p className="text-center text-red-500 mb-2">Saldo insuficiente para fazer esta aposta.</p>}
                  {betPlaced && <p className="text-center text-green-400 mb-2">Bilhete registrado com sucesso! Boa sorte!</p>}

                  <button 
                      onClick={handleConfirm}
                      disabled={!allPredictionsMade || !hasSufficientBalance}
                      className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-4 px-4 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:text-gray-400"
                  >
                      {`Confirmar Bilhete (Valor: R$ ${ticketCost.toFixed(2)})`}
                  </button>
              </div>
          </div>

          <BetHistory />
          <AllBetsFeed />
          <Leaderboard />

          {showBuyBalanceModal && <BuyBalanceModal onClose={() => setShowBuyBalanceModal(false)} />}
      </div>
  );
};

const PredictionCard: React.FC<{ match: Match; userPrediction?: Outcome; onPredict: (matchId: string, outcome: Outcome) => void; formattedDate: string; }> = ({ match, userPrediction, onPredict, formattedDate }) => {
  
  const getButtonClass = (outcome: Outcome) => {
    let baseClass = "flex-1 py-3 px-2 rounded-lg font-semibold transition-colors text-sm md:text-base";
    if (userPrediction === outcome) {
        return `${baseClass} bg-yellow-500 text-gray-900`;
    }
    return `${baseClass} bg-gray-700 hover:bg-gray-600 text-white`;
  };

  return (
      <div className={`bg-gray-800 p-4 rounded-lg shadow-md`}>
          <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                  <TeamLogo teamName={match.homeTeam} />
                  <span className="font-bold text-lg hidden sm:inline">{match.homeTeam}</span>
              </div>
              <div className="text-center">
                  <span className="text-gray-400 text-sm">{formattedDate}</span>
                  <div className="text-2xl font-bold">VS</div>
              </div>
              <div className="flex items-center gap-3">
                   <span className="font-bold text-lg hidden sm:inline">{match.awayTeam}</span>
                  <TeamLogo teamName={match.awayTeam} />
              </div>
          </div>
          <div className="flex justify-center gap-2 md:gap-4">
              <button onClick={() => onPredict(match.id, Outcome.HOME_WIN)} className={getButtonClass(Outcome.HOME_WIN)}>
                  Vitória <span className="hidden sm:inline">{match.homeTeam}</span>
              </button>
              <button onClick={() => onPredict(match.id, Outcome.DRAW)} className={getButtonClass(Outcome.DRAW)}>
                  Empate
              </button>
              <button onClick={() => onPredict(match.id, Outcome.AWAY_WIN)} className={getButtonClass(Outcome.AWAY_WIN)}>
                  Vitória <span className="hidden sm:inline">{match.awayTeam}</span>
              </button>
          </div>
      </div>
  );
};

const TicketSummaryCard: React.FC<{ match: Match; userPrediction?: Outcome }> = ({ match, userPrediction }) => {
    
    const getOutcomeText = (outcome: Outcome | undefined, home: string, away: string) => {
        if (!outcome) return 'Não palpitou';
        if (outcome === Outcome.HOME_WIN) return `Vitória ${home}`;
        if (outcome === Outcome.AWAY_WIN) return `Vitória ${away}`;
        if (outcome === Outcome.DRAW) return 'Empate';
        return 'Pendente';
    };

    const isPending = match.result === Outcome.PENDING;
    const isCorrect = !isPending && userPrediction === match.result;
    const isIncorrect = !isPending && userPrediction !== match.result;

    const bgColor = isCorrect ? 'bg-green-500/10' : isIncorrect ? 'bg-red-500/10' : 'bg-gray-800';
    const borderColor = isCorrect ? 'border-green-500/50' : isIncorrect ? 'border-red-500/50' : 'border-gray-700';

    return (
        <div className={`border ${borderColor} ${bgColor} p-4 rounded-lg`}>
            <div className="flex justify-between items-center">
                <div className="flex-1 flex items-center gap-2">
                    <TeamLogo teamName={match.homeTeam} size="small"/>
                    <span className="font-semibold">{match.homeTeam}</span>
                </div>
                 <div className="text-gray-400 mx-2">vs</div>
                <div className="flex-1 flex items-center gap-2 justify-end">
                    <span className="font-semibold">{match.awayTeam}</span>
                    <TeamLogo teamName={match.awayTeam} size="small"/>
                </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-700 flex justify-between items-center text-sm">
                <div>
                    <span className="text-gray-400">Seu palpite: </span>
                    <span className="font-bold">{getOutcomeText(userPrediction, match.homeTeam, match.awayTeam)}</span>
                </div>
                <div className="flex items-center gap-2">
                    {isCorrect && <CheckIcon className="w-5 h-5 text-green-400"/>}
                    {isIncorrect && <XIcon className="w-5 h-5 text-red-400"/>}
                    <span className={`font-bold ${isCorrect ? 'text-green-400' : isIncorrect ? 'text-red-400' : 'text-gray-400'}`}>
                        {isPending ? 'Aguardando' : 'Resultado: ' + getOutcomeText(match.result, match.homeTeam, match.awayTeam)}
                    </span>
                </div>
            </div>
        </div>
    );
};

const BetHistory: React.FC = () => {
    const { currentUser, matches } = useAppContext();
    const user = currentUser as User;
    const [expandedBetId, setExpandedBetId] = useState<string | null>(null);

    const handleToggle = (betId: string) => {
        setExpandedBetId(prevId => (prevId === betId ? null : betId));
    };

    if (user.bets.length === 0) {
        return (
            <div className="bg-gray-800/50 p-6 rounded-lg text-center">
                <h2 className="text-2xl font-bold mb-2">Histórico de Apostas</h2>
                <p className="text-gray-400">Você ainda não fez nenhuma aposta.</p>
            </div>
        );
    }

    const calculateStats = (bet: Bet) => {
        let hits = 0;
        let misses = 0;
        matches.forEach(match => {
            if (match.result !== Outcome.PENDING) {
                if (bet.predictions[match.id] === match.result) {
                    hits++;
                } else if (bet.predictions[match.id]) {
                    misses++;
                }
            }
        });
        return { hits, misses, points: bet.score };
    };

    const sortedBets = useMemo(() =>
        [...user.bets].sort((a, b) => parseInt(b.id.replace('bet', '')) - parseInt(a.id.replace('bet', ''))),
        [user.bets]
    );

    return (
        <div className="bg-gray-800/50 p-4 rounded-lg space-y-4">
            <h2 className="text-2xl font-bold">Histórico de Apostas</h2>
            {sortedBets.map((bet, index) => {
                const stats = calculateStats(bet);
                const isOpen = expandedBetId === bet.id;
                return (
                    <div key={bet.id} className="bg-gray-900/50 rounded-lg">
                        <div
                            className="p-4 flex justify-between items-center cursor-pointer transition-colors hover:bg-gray-800/50"
                            onClick={() => handleToggle(bet.id)}
                        >
                            <div>
                                <p className="font-bold text-lg text-yellow-400">Bilhete #{sortedBets.length - index}</p>
                                <p className="text-sm text-gray-400">
                                    {new Date(parseInt(bet.id.replace('bet', ''))).toLocaleString('pt-BR')}
                                </p>
                            </div>
                            <div className="flex items-center gap-4 text-center">
                                <div className="hidden sm:block">
                                    <p className="text-green-400 font-bold">{stats.hits}</p>
                                    <p className="text-xs text-gray-400">Acertos</p>
                                </div>
                                <div className="hidden sm:block">
                                    <p className="text-red-400 font-bold">{stats.misses}</p>
                                    <p className="text-xs text-gray-400">Erros</p>
                                </div>
                                <div>
                                    <p className="text-yellow-400 font-bold text-lg">{stats.points}</p>
                                    <p className="text-xs text-gray-400">Pontos</p>
                                </div>
                                <svg xmlns="http://www.w3.org/2000/svg" className={`w-6 h-6 text-gray-400 transition-transform transform ${isOpen ? 'rotate-180' : 'rotate-0'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>
                        {isOpen && (
                            <div className="p-4 border-t border-gray-700 space-y-4">
                                {matches.map(match => (
                                    <TicketSummaryCard key={match.id} match={match} userPrediction={bet.predictions[match.id]} />
                                ))}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

const AllBetsFeed: React.FC = () => {
    const { users, matches } = useAppContext();

    const allBetsWithUsers = useMemo(() => {
        return users
            .flatMap(user => 
                user.bets.map((bet, betIndex) => ({
                    user,
                    bet,
                    betIndex: user.bets.length - betIndex, // Show #1 for the first bet user made
                    timestamp: parseInt(bet.id.replace('bet', ''), 10)
                }))
            )
            .sort((a, b) => b.timestamp - a.timestamp);
    }, [users]);

    if (allBetsWithUsers.length === 0) {
        return (
            <div className="bg-gray-800/50 p-6 rounded-lg text-center">
                <h2 className="text-2xl font-bold mb-2">Atividade de Bilhetes da Rodada</h2>
                <p className="text-gray-400">Nenhum bilhete foi registrado para esta rodada ainda.</p>
            </div>
        );
    }
    
    return (
        <div className="bg-gray-800/50 p-4 rounded-lg space-y-4">
            <h2 className="text-2xl font-bold">Atividade de Bilhetes da Rodada</h2>
            {allBetsWithUsers.map(({ user, bet, betIndex }) => (
                <PublicBetCard key={bet.id} user={user} bet={bet} betIndex={betIndex} />
            ))}
        </div>
    );
};

const PublicBetCard: React.FC<{user: User, bet: Bet, betIndex: number}> = ({ user, bet, betIndex }) => {
    const { matches } = useAppContext();
    const [isOpen, setIsOpen] = useState(false);

    const calculateStats = useCallback((bet: Bet) => {
        let hits = 0;
        let misses = 0;
        matches.forEach(match => {
            if (match.result !== Outcome.PENDING) {
                if (bet.predictions[match.id] === match.result) {
                    hits++;
                } else if(bet.predictions[match.id]) {
                    misses++;
                }
            }
        });
        return { hits, misses, points: bet.score };
    }, [matches]);

    const stats = calculateStats(bet);

    return (
        <div className="bg-gray-900/50 rounded-lg">
            <div 
                className="p-4 flex justify-between items-center cursor-pointer transition-colors hover:bg-gray-800/50"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div>
                    <p className="font-bold">{user.name}</p>
                    <p className="text-sm text-gray-400">Bilhete #{betIndex}</p>
                </div>
                <div className="flex items-center gap-4 text-center">
                    <div className="hidden sm:block">
                        <p className="text-green-400 font-bold">{stats.hits}</p>
                        <p className="text-xs text-gray-400">Acertos</p>
                    </div>
                    <div className="hidden sm:block">
                        <p className="text-red-400 font-bold">{stats.misses}</p>
                        <p className="text-xs text-gray-400">Erros</p>
                    </div>
                    <div>
                        <p className="text-yellow-400 font-bold text-lg">{stats.points}</p>
                        <p className="text-xs text-gray-400">Pontos</p>
                    </div>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`w-6 h-6 text-gray-400 transition-transform transform ${isOpen ? 'rotate-180' : 'rotate-0'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>
            {isOpen && (
                <div className="p-4 border-t border-gray-700 space-y-4">
                     {matches.map(match => (
                        <TicketSummaryCard key={match.id} match={match} userPrediction={bet.predictions[match.id]} />
                    ))}
                </div>
            )}
        </div>
    );
};

const Leaderboard: React.FC = () => {
    const { users, matches, config } = useAppContext();

    const areAllMatchesFinished = useMemo(() => matches.length > 0 && matches.every(m => m.result !== Outcome.PENDING), [matches]);

    const leaderboardData = useMemo(() => {
        const usersWithStats = users.map(user => {
            const maxScore = Math.max(0, ...user.bets.map(bet => bet.score));
            const bestBet = user.bets.find(bet => bet.score === maxScore);
            const hits = bestBet ? matches.filter(match => match.result !== Outcome.PENDING && bestBet.predictions[match.id] === match.result).length : 0;
            return { ...user, score: maxScore, hits };
        }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

        if (!areAllMatchesFinished) {
            return usersWithStats.map(u => ({ ...u, prize: 0, isWinner: false }));
        }

        const maxScoreOverall = Math.max(...usersWithStats.map(u => u.score), 0);
        const winners = usersWithStats.filter(u => u.score === maxScoreOverall && maxScoreOverall > 0);
        
        const totalBets = users.reduce((acc, user) => acc + user.bets.length, 0);
        const totalPool = totalBets * config.betFee;

        const totalSellerCommission = users.reduce((acc, user) => {
            if (user.sellerId) {
                const sellerCommissionForUser = user.bets.length * config.betFee * config.sellerPercentage;
                return acc + sellerCommissionForUser;
            }
            return acc;
        }, 0);
    
        const poolAfterSellerCut = totalPool - totalSellerCommission;
        const adminCut = poolAfterSellerCut * config.adminPercentage;
        const winnerPrize = poolAfterSellerCut - adminCut;

        const prizePerWinner = winners.length > 0 ? winnerPrize / winners.length : 0;
        
        return usersWithStats.map(u => ({
            ...u,
            prize: winners.some(w => w.id === u.id) ? prizePerWinner : 0,
            isWinner: winners.some(w => w.id === u.id),
        }));
    }, [users, matches, config, areAllMatchesFinished]);

    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold text-yellow-400 mb-4">Classificação (Melhor Bilhete)</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-gray-700">
                            <th className="p-3">Pos.</th>
                            <th className="p-3">Nome</th>
                            <th className="p-3 text-center">Pontos</th>
                            <th className="p-3 text-center">Acertos</th>
                            <th className="p-3 text-right">Prêmio (R$)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {leaderboardData.map((user, index) => (
                            <tr key={user.id} className={`border-b border-gray-700 transition-colors ${user.isWinner ? 'bg-yellow-500/10' : ''}`}>
                                <td className="p-3 font-bold">{index + 1}º</td>
                                <td className="p-3 font-semibold flex items-center gap-2">
                                    {user.isWinner && <TrophyIcon className="w-5 h-5 text-yellow-400"/>}
                                    {user.name}
                                </td>
                                <td className="p-3 text-center font-bold text-yellow-400">{user.score}</td>
                                <td className="p-3 text-center text-green-400">{user.hits}</td>
                                <td className="p-3 text-right font-bold text-green-400">
                                    {user.prize > 0 ? user.prize.toFixed(2) : '-'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


const AdminDashboard: React.FC = () => {
    const { matches, users, config, updateMatchResult, updateConfig, addMatch, updateUserPassword, updateUser, deleteUser, addBalance, addSellerBalance } = useAppContext();
    
    const [userForPasswordChange, setUserForPasswordChange] = useState<User | null>(null);
    const [newPassword, setNewPassword] = useState('');
    const [passwordChanged, setPasswordChanged] = useState(false);

    const [userToEditDetails, setUserToEditDetails] = useState<User | null>(null);
    const [editedUserData, setEditedUserData] = useState<Partial<User>>({});
    const [userUpdated, setUserUpdated] = useState(false);

    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    
    const [userForBalance, setUserForBalance] = useState<User | null>(null);
    const [balanceAmount, setBalanceAmount] = useState<number>(0);
    const [balanceAdded, setBalanceAdded] = useState(false);
    
    const [sellerForBalance, setSellerForBalance] = useState<Seller | null>(null);

    const handleOpenPasswordModal = (user: User) => {
        setUserForPasswordChange(user);
        setNewPassword('');
        setPasswordChanged(false);
    };

    const handleClosePasswordModal = () => setUserForPasswordChange(null);

    const handleSavePassword = () => {
        if (userForPasswordChange && newPassword) {
            updateUserPassword(userForPasswordChange.id, newPassword);
            setPasswordChanged(true);
            setTimeout(() => { handleClosePasswordModal(); }, 2000);
        }
    };

    const handleOpenEditModal = (user: User) => {
        setUserToEditDetails(user);
        setEditedUserData({ name: user.name, username: user.username, phone: user.phone, pixKey: user.pixKey });
        setUserUpdated(false);
    };

    const handleCloseEditModal = () => { setUserToEditDetails(null); setEditedUserData({}); };

    const handleEditFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setEditedUserData(prev => ({ ...prev, [id]: value }));
    };

    const handleSaveUserChanges = () => {
        if (userToEditDetails) {
            updateUser(userToEditDetails.id, editedUserData);
            setUserUpdated(true);
            setTimeout(() => { handleCloseEditModal(); }, 2000);
        }
    };

    const handleOpenDeleteModal = (user: User) => setUserToDelete(user);
    const handleCloseDeleteModal = () => setUserToDelete(null);

    const handleConfirmDelete = () => {
        if (userToDelete) {
            deleteUser(userToDelete.id);
            handleCloseDeleteModal();
        }
    };
    
    const handleOpenBalanceModal = (user: User) => {
        setUserForBalance(user);
        setBalanceAmount(0);
        setBalanceAdded(false);
    };
    const handleCloseBalanceModal = () => setUserForBalance(null);

    const handleSaveBalance = () => {
        if (userForBalance && balanceAmount > 0) {
            addBalance(userForBalance.id, balanceAmount);
            setBalanceAdded(true);
            setTimeout(() => { handleCloseBalanceModal(); }, 2000);
        }
    };
    
    const handleOpenSellerBalanceModal = (seller: Seller) => {
        setSellerForBalance(seller);
        setBalanceAmount(0);
        setBalanceAdded(false);
    };
    const handleCloseSellerBalanceModal = () => setSellerForBalance(null);

    const handleSaveSellerBalance = () => {
        if (sellerForBalance && balanceAmount > 0) {
            addSellerBalance(sellerForBalance.id, balanceAmount);
            setBalanceAdded(true);
            setTimeout(() => { handleCloseSellerBalanceModal(); }, 2000);
        }
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold">Painel do Administrador</h1>
            
            <PrizePool />
            <AdminNotifications />
            
            <AdminConfigForm currentConfig={config} onSave={updateConfig} />
            <AdminManageSellers onAddBalanceClick={handleOpenSellerBalanceModal} />
            <AdminAddMatchForm onAddMatch={addMatch} />
            
            <div className="bg-gray-800 p-4 rounded-lg">
                <h2 className="text-xl font-bold mb-4">Gerenciar Resultados</h2>
                <div className="space-y-4">
                    {matches.map(match => (
                        <AdminMatchCard key={match.id} match={match} onResultChange={updateMatchResult} />
                    ))}
                </div>
            </div>
            
            <div className="bg-gray-800 p-4 rounded-lg">
                <h2 className="text-xl font-bold mb-4">Gerenciar Participantes</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-700">
                                <th className="p-3">Nome</th>
                                <th className="p-3">Saldo (R$)</th>
                                <th className="p-3">Telefone</th>
                                <th className="p-3">Chave PIX</th>
                                <th className="p-3 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} className="border-b border-gray-700 last:border-b-0">
                                    <td className="p-3">{user.name}</td>
                                    <td className="p-3 font-semibold text-green-400">{user.balance.toFixed(2)}</td>
                                    <td className="p-3">{user.phone}</td>
                                    <td className="p-3">{user.pixKey}</td>
                                    <td className="p-3 text-right">
                                        <div className="flex justify-end gap-2 flex-wrap">
                                             <button onClick={() => handleOpenBalanceModal(user)} className="bg-green-600 hover:bg-green-700 text-white font-semibold py-1 px-3 rounded-lg text-sm transition-colors"> Add Saldo </button>
                                            <button onClick={() => handleOpenEditModal(user)} className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-1 px-3 rounded-lg text-sm transition-colors"> Editar </button>
                                            <button onClick={() => handleOpenPasswordModal(user)} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1 px-3 rounded-lg text-sm transition-colors"> Senha </button>
                                            <button onClick={() => handleOpenDeleteModal(user)} className="bg-red-600 hover:bg-red-700 text-white font-semibold py-1 px-3 rounded-lg text-sm transition-colors"> Excluir </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {sellerForBalance && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                        {!balanceAdded ? (
                            <>
                                <h3 className="text-xl font-bold mb-2">Adicionar Saldo ao Vendedor</h3>
                                <p className="mb-6 text-gray-400"> Adicionando saldo para <span className="font-semibold text-white">{sellerForBalance.name}</span>. </p>
                                <InputField id="balanceAmount" label="Valor a Adicionar (R$)" type="number" value={balanceAmount} onChange={(e) => setBalanceAmount(parseFloat(e.target.value) || 0)} placeholder="0.00" step="0.01" />
                                <div className="mt-6 flex justify-end gap-4">
                                    <button onClick={handleCloseSellerBalanceModal} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"> Cancelar </button>
                                    <button onClick={handleSaveSellerBalance} disabled={balanceAmount <= 0} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"> Adicionar </button>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-4">
                                <CheckIcon className="w-16 h-16 text-green-400 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-white">Saldo Adicionado!</h3>
                                <p className="text-gray-400 mt-2">O valor de R$ {balanceAmount.toFixed(2)} foi adicionado com sucesso.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
            
            {userForBalance && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                        {!balanceAdded ? (
                            <>
                                <h3 className="text-xl font-bold mb-2">Adicionar Saldo</h3>
                                <p className="mb-6 text-gray-400"> Adicionando saldo para <span className="font-semibold text-white">{userForBalance.name}</span>. </p>
                                <InputField id="balanceAmount" label="Valor a Adicionar (R$)" type="number" value={balanceAmount} onChange={(e) => setBalanceAmount(parseFloat(e.target.value) || 0)} placeholder="0.00" step="0.01" />
                                <div className="mt-6 flex justify-end gap-4">
                                    <button onClick={handleCloseBalanceModal} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"> Cancelar </button>
                                    <button onClick={handleSaveBalance} disabled={balanceAmount <= 0} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"> Adicionar </button>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-4">
                                <CheckIcon className="w-16 h-16 text-green-400 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-white">Saldo Adicionado!</h3>
                                <p className="text-gray-400 mt-2">O valor de R$ {balanceAmount.toFixed(2)} foi adicionado com sucesso.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {userForPasswordChange && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                        {!passwordChanged ? (
                            <>
                                <h3 className="text-xl font-bold mb-2">Alterar Senha</h3>
                                <p className="mb-6 text-gray-400">
                                    Você está alterando a senha de <span className="font-semibold text-white">{userForPasswordChange.name}</span>.
                                </p>
                                <InputField id="newPassword" label="Nova Senha" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Digite a nova senha" />
                                <div className="mt-6 flex justify-end gap-4">
                                    <button onClick={handleClosePasswordModal} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"> Cancelar </button>
                                    <button onClick={handleSavePassword} disabled={!newPassword} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"> Salvar Alterações </button>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-4">
                                <CheckIcon className="w-16 h-16 text-green-400 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-white">Senha Alterada!</h3>
                                <p className="text-gray-400 mt-2">A senha foi atualizada com sucesso.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {userToEditDetails && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                        {!userUpdated ? (
                            <>
                                <h3 className="text-xl font-bold mb-2">Editar Usuário</h3>
                                <p className="mb-6 text-gray-400"> Editando dados de <span className="font-semibold text-white">{userToEditDetails.name}</span>. </p>
                                <div className="space-y-4">
                                    <InputField id="name" label="Nome Completo" type="text" value={editedUserData.name || ''} onChange={handleEditFormChange} />
                                    <InputField id="username" label="Nome de Usuário" type="text" value={editedUserData.username || ''} onChange={handleEditFormChange} />
                                    <InputField id="phone" label="Telefone" type="tel" value={editedUserData.phone || ''} onChange={handleEditFormChange} />
                                    <InputField id="pixKey" label="Chave PIX" type="text" value={editedUserData.pixKey || ''} onChange={handleEditFormChange} />
                                </div>
                                <div className="mt-6 flex justify-end gap-4">
                                    <button onClick={handleCloseEditModal} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"> Cancelar </button>
                                    <button onClick={handleSaveUserChanges} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-2 px-4 rounded-lg transition-colors"> Salvar Alterações </button>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-4">
                                <CheckIcon className="w-16 h-16 text-green-400 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-white">Usuário Atualizado!</h3>
                                <p className="text-gray-400 mt-2">Os dados foram salvos com sucesso.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {userToDelete && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md text-center">
                        <h3 className="text-xl font-bold mb-2 text-red-500">Confirmar Exclusão</h3>
                        <p className="mb-6 text-gray-300"> Tem certeza que deseja excluir o usuário <span className="font-semibold text-white">{userToDelete.name}</span>? <br/> <span className="font-bold">Esta ação não pode ser desfeita.</span> </p>
                        <div className="flex justify-center gap-4">
                            <button onClick={handleCloseDeleteModal} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"> Cancelar </button>
                            <button onClick={handleConfirmDelete} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"> Excluir </button>
                        </div>
                    </div>
                </div>
            )}

            <AdminManageLogos />
            <Leaderboard />
        </div>
    );
};

const BuyBalanceModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { currentUser } = useAppContext();
    const amounts = [10, 20, 50, 100];
    const WHATSAPP_NUMBER = "5588994419892"; // E.164 format for international numbers

    const handlePurchase = (amount: number) => {
        const message = encodeURIComponent(
            `Olá, gostaria de solicitar um depósito de R$ ${amount.toFixed(2)} para o bolão. Meu usuário é: ${(currentUser as User)?.username}`
        );
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
        window.open(url, '_blank');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                <h3 className="text-xl font-bold mb-2">Comprar Saldo</h3>
                <p className="mb-6 text-gray-400">
                    Selecione um valor para depositar. Você será redirecionado para o WhatsApp para confirmar a transação com o administrador. O saldo será adicionado manualmente após a confirmação.
                </p>
                <div className="grid grid-cols-2 gap-4">
                    {amounts.map(amount => (
                        <button
                            key={amount}
                            onClick={() => handlePurchase(amount)}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-4 rounded-lg transition-colors text-lg"
                        >
                            R$ {amount.toFixed(2)}
                        </button>
                    ))}
                </div>
                <div className="mt-6 flex justify-end">
                    <button
                        onClick={onClose}
                        className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                        Fechar
                    </button>
                </div>
            </div>
        </div>
    );
};


const AdminConfigForm: React.FC<{ currentConfig: AppConfig, onSave: (newConfig: Partial<AppConfig>) => void }> = ({ currentConfig, onSave }) => {
    const [config, setConfig] = useState(currentConfig);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setConfig(currentConfig);
    }, [currentConfig]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setConfig(prev => ({ ...prev, [id]: parseFloat(value) }));
    };

    const handlePercentageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setConfig(prev => ({ ...prev, [id]: parseFloat(value) / 100 }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(config);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };
    
    return (
        <div className="bg-gray-800 p-4 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Configurações Gerais</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <InputField id="betFee" label="Valor da Aposta (R$)" type="number" value={config.betFee} onChange={handleChange} step="0.01" />
                <div>
                    <label htmlFor="adminPercentage" className="block text-sm font-medium text-gray-300 text-left mb-2">Taxa ADM (%)</label>
                    <input id="adminPercentage" type="number" value={config.adminPercentage * 100} onChange={handlePercentageChange} step="1" className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                </div>
                <div>
                    <label htmlFor="sellerPercentage" className="block text-sm font-medium text-gray-300 text-left mb-2">Comissão Vendedor (%)</label>
                    <input id="sellerPercentage" type="number" value={config.sellerPercentage * 100} onChange={handlePercentageChange} step="1" className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                </div>
                <InputField id="pointsPerCorrectPrediction" label="Pontos por Acerto" type="number" value={config.pointsPerCorrectPrediction} onChange={handleChange} step="1" />

                <div className="md:col-span-4 flex justify-end items-center gap-4">
                    {saved && <span className="text-green-400 text-sm">Salvo com sucesso!</span>}
                    <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">Salvar</button>
                </div>
            </form>
        </div>
    );
};

const AdminAddMatchForm: React.FC<{ onAddMatch: (match: Omit<Match, 'id' | 'result'>) => void }> = ({ onAddMatch }) => {
    const [homeTeam, setHomeTeam] = useState('');
    const [awayTeam, setAwayTeam] = useState('');
    const [matchDate, setMatchDate] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (homeTeam && awayTeam && matchDate && homeTeam !== awayTeam) {
            onAddMatch({ homeTeam, awayTeam, matchDate });
            setHomeTeam('');
            setAwayTeam('');
            setMatchDate('');
        } else if (homeTeam === awayTeam) {
            alert("O time da casa não pode ser igual ao time visitante.");
        }
    };

    const availableAwayTeams = allTeams.filter(t => t.name !== homeTeam);

    const TeamSelect: React.FC<{id: string, label: string, value: string, onChange: (val: string) => void, teams: {name: string, logo?: string}[], disabled?: boolean}> = ({ id, label, value, onChange, teams, disabled }) => (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-300 text-left mb-2">{label}</label>
            <div className="flex items-center gap-2">
                {value && <TeamLogo teamName={value} size="small"/>}
                <select id={id} value={value} onChange={e => onChange(e.target.value)} required className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500" disabled={disabled}>
                    <option value="">Selecione...</option>
                    <optgroup label="Série A">
                        {BRAZILIAN_TEAMS.serieA.filter(t => teams.some(at => at.name === t.name)).map(team => <option key={team.name} value={team.name}>{team.name}</option>)}
                    </optgroup>
                     <optgroup label="Série B">
                        {BRAZILIAN_TEAMS.serieB.filter(t => teams.some(at => at.name === t.name)).map(team => <option key={team.name} value={team.name}>{team.name}</option>)}
                    </optgroup>
                </select>
            </div>
        </div>
    );

    return (
        <div className="bg-gray-800 p-4 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Adicionar Nova Partida</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <TeamSelect id="homeTeam" label="Time da Casa" value={homeTeam} onChange={setHomeTeam} teams={allTeams} />
                <TeamSelect id="awayTeam" label="Time Visitante" value={awayTeam} onChange={setAwayTeam} teams={availableAwayTeams} disabled={!homeTeam}/>
                
                <div>
                    <label htmlFor="matchDate" className="block text-sm font-medium text-gray-300 text-left mb-2">Data e Hora</label>
                    <input id="matchDate" type="datetime-local" value={matchDate} onChange={e => setMatchDate(e.target.value)} required className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                </div>
                
                <div className="md:col-span-3 flex justify-end">
                    <button type="submit" className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-colors">Adicionar Partida</button>
                </div>
            </form>
        </div>
    );
};


const AdminMatchCard: React.FC<{match: Match, onResultChange: (matchId: string, result: Outcome) => void}> = ({ match, onResultChange }) => {
    
    const getSelectClass = () => {
        switch (match.result) {
            case Outcome.HOME_WIN: return "bg-blue-600";
            case Outcome.AWAY_WIN: return "bg-purple-600";
            case Outcome.DRAW: return "bg-yellow-600";
            default: return "bg-gray-600";
        }
    };

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between bg-gray-700 p-3 rounded-lg gap-4">
            <div className="flex-1 flex items-center justify-center sm:justify-start gap-2 w-full">
                <TeamLogo teamName={match.homeTeam} size="small"/>
                <span className="font-semibold">{match.homeTeam}</span>
                <span className="text-gray-400 mx-2">vs</span>
                <span className="font-semibold">{match.awayTeam}</span>
                <TeamLogo teamName={match.awayTeam} size="small"/>
            </div>
            <select
                value={match.result}
                onChange={(e) => onResultChange(match.id, e.target.value as Outcome)}
                className={`text-white p-2 rounded-lg focus:outline-none transition-colors w-full sm:w-auto ${getSelectClass()}`}
            >
                <option value={Outcome.PENDING}>Pendente</option>
                <option value={Outcome.HOME_WIN}>Vitória {match.homeTeam}</option>
                <option value={Outcome.DRAW}>Empate</option>
                <option value={Outcome.AWAY_WIN}>Vitória {match.awayTeam}</option>
            </select>
        </div>
    );
};

const AdminManageSellers: React.FC<{ onAddBalanceClick: (seller: Seller) => void }> = ({ onAddBalanceClick }) => {
    const { sellers, users, config, addSeller, deleteSeller } = useAppContext();

    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name && username && password) {
            addSeller({ name, username, password });
            setName('');
            setUsername('');
            setPassword('');
        }
    };

    const calculateSellerStats = (sellerId: string) => {
        const affiliatedUsers = users.filter(u => u.sellerId === sellerId);
        const totalBets = affiliatedUsers.reduce((acc, user) => acc + user.bets.length, 0);
        const commission = totalBets * config.betFee * config.sellerPercentage;
        return { affiliatedCount: affiliatedUsers.length, commission };
    };

    return (
        <div className="bg-gray-800 p-4 rounded-lg space-y-6">
            <div>
                <h2 className="text-xl font-bold mb-4">Adicionar Novo Vendedor</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="md:col-span-1">
                        <InputField id="sellerName" label="Nome Completo" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nome do Vendedor" />
                    </div>
                    <div className="md:col-span-1">
                        <InputField id="sellerUsername" label="Nome de Usuário" type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="usuario_vendedor" />
                    </div>
                    <div className="md:col-span-1">
                        <InputField id="sellerPassword" label="Senha" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
                    </div>
                    <div className="md:col-span-1">
                        <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-colors">Adicionar Vendedor</button>
                    </div>
                </form>
            </div>

            <div>
                <h2 className="text-xl font-bold mb-4">Vendedores Cadastrados</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-700">
                                <th className="p-3">Nome</th>
                                <th className="p-3">Usuário</th>
                                <th className="p-3">Saldo (R$)</th>
                                <th className="p-3 text-center">Clientes</th>
                                <th className="p-3 text-center">Comissão (R$)</th>
                                <th className="p-3 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sellers.map(seller => {
                                const stats = calculateSellerStats(seller.id);
                                return (
                                    <tr key={seller.id} className="border-b border-gray-700 last:border-b-0">
                                        <td className="p-3">{seller.name}</td>
                                        <td className="p-3">{seller.username}</td>
                                        <td className="p-3 font-semibold text-green-400">{seller.balance.toFixed(2)}</td>
                                        <td className="p-3 text-center">{stats.affiliatedCount}</td>
                                        <td className="p-3 text-center font-semibold text-orange-400">{stats.commission.toFixed(2)}</td>
                                        <td className="p-3 text-right">
                                            <div className="flex justify-end gap-2 flex-wrap">
                                                <button onClick={() => onAddBalanceClick(seller)} className="bg-green-600 hover:bg-green-700 text-white font-semibold py-1 px-3 rounded-lg text-sm transition-colors"> Add Saldo </button>
                                                <button onClick={() => deleteSeller(seller.id)} className="bg-red-600 hover:bg-red-700 text-white font-semibold py-1 px-3 rounded-lg text-sm transition-colors"> Excluir </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const AdminManageLogos: React.FC = () => {
    const { updateTeamLogo } = useAppContext();
    const [inputs, setInputs] = useState<{ [key: string]: string }>({});
    const [saved, setSaved] = useState<string | null>(null);

    const handleInputChange = (teamName: string, value: string) => {
        setInputs(prev => ({ ...prev, [teamName]: value }));
    };

    const handleSave = (teamName: string) => {
        const url = inputs[teamName];
        if (url) {
            updateTeamLogo(teamName, url);
            setSaved(teamName);
            setTimeout(() => setSaved(null), 2000);
            setInputs(prev => ({ ...prev, [teamName]: '' }));
        }
    };

    const sortedTeams = useMemo(() => [...allTeams].sort((a, b) => a.name.localeCompare(b.name)), []);

    return (
        <div className="bg-gray-800 p-4 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Gerenciar Logos dos Times</h2>
            <div className="space-y-4">
                {sortedTeams.map(team => (
                    <div key={team.name} className="flex flex-col sm:flex-row items-center justify-between bg-gray-700 p-3 rounded-lg gap-4">
                        <div className="flex-1 flex items-center gap-4 w-full">
                            <TeamLogo teamName={team.name} size="small" />
                            <span className="font-semibold">{team.name}</span>
                        </div>
                        <div className="flex-1 flex flex-col sm:flex-row items-center gap-2 w-full">
                            <input
                                type="url"
                                placeholder="Cole a URL do logo aqui"
                                value={inputs[team.name] || ''}
                                onChange={(e) => handleInputChange(team.name, e.target.value)}
                                className="flex-grow w-full bg-gray-600 border border-gray-500 text-white rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                            <button
                                onClick={() => handleSave(team.name)}
                                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-500"
                                disabled={!inputs[team.name]}
                            >
                                {saved === team.name ? 'Salvo!' : 'Salvar'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const SellerCommissionStatement: React.FC = () => {
    const { currentUser, users, config } = useAppContext();
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const seller = currentUser as Seller;

    const statementData = useMemo(() => {
        const startTimestamp = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : 0;
        const endTimestamp = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : Date.now();

        const affiliatedUsers = users.filter(u => u.sellerId === seller.id);
        
        return affiliatedUsers.map(user => {
            const filteredBets = user.bets.filter(bet => {
                const betTimestamp = parseInt(bet.id.replace('bet', ''));
                return betTimestamp >= startTimestamp && betTimestamp <= endTimestamp;
            });

            if (filteredBets.length === 0) {
                return null;
            }

            const betCount = filteredBets.length;
            const commission = betCount * config.betFee * config.sellerPercentage;
            const lastBetTimestamp = Math.max(...filteredBets.map(b => parseInt(b.id.replace('bet', ''))));
            const lastBetDate = new Date(lastBetTimestamp);

            return {
                userName: user.name,
                betCount,
                commission,
                lastBetDate: lastBetDate.toLocaleString('pt-BR'),
            };
        }).filter(Boolean).sort((a,b) => b!.commission - a!.commission);
    }, [users, seller.id, config, startDate, endDate]);

    const handleClearFilter = () => {
        setStartDate('');
        setEndDate('');
    };

    return (
        <div className="bg-gray-700/50 p-6 rounded-lg">
            <h3 className="text-xl font-bold text-white mb-4">Extrato de Comissões</h3>
            <div className="flex flex-col md:flex-row gap-4 mb-6 items-center">
                 <div className="flex-1 w-full">
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-300 mb-1">Data de Início</label>
                    <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-gray-800 border-gray-600 rounded-lg p-2 text-white" />
                 </div>
                 <div className="flex-1 w-full">
                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-300 mb-1">Data de Fim</label>
                    <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-gray-800 border-gray-600 rounded-lg p-2 text-white" />
                </div>
                <button onClick={handleClearFilter} className="w-full md:w-auto bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg transition-colors mt-2 md:mt-6">
                    Limpar
                </button>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b-2 border-gray-600">
                            <th className="p-3">Cliente</th>
                            <th className="p-3 text-center">Nº de Bilhetes</th>
                            <th className="p-3 text-center">Comissão Gerada (R$)</th>
                            <th className="p-3 text-right">Última Aposta</th>
                        </tr>
                    </thead>
                    <tbody>
                        {statementData.length > 0 ? statementData.map((data, index) => (
                            <tr key={index} className="border-b border-gray-600 last:border-b-0">
                                <td className="p-3 font-semibold">{data!.userName}</td>
                                <td className="p-3 text-center">{data!.betCount}</td>
                                <td className="p-3 text-center font-bold text-orange-400">{data!.commission.toFixed(2)}</td>
                                <td className="p-3 text-right text-gray-400">{data!.lastBetDate}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={4} className="text-center p-6 text-gray-400">
                                    Nenhuma comissão encontrada para o período selecionado.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


const SellerDashboard: React.FC = () => {
    const { currentUser, users, config } = useAppContext();
    const seller = currentUser as Seller;

    const { affiliatedCount, commission } = useMemo(() => {
        const affiliatedUsers = users.filter(u => u.sellerId === seller.id);
        const totalBets = affiliatedUsers.reduce((acc, user) => acc + user.bets.length, 0);
        const commissionValue = totalBets * config.betFee * config.sellerPercentage;
        return { affiliatedCount: affiliatedUsers.length, commission: commissionValue };
    }, [users, seller.id, config]);
    
    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg text-center">
                <h1 className="text-3xl font-bold text-yellow-400 mb-4">Painel do Vendedor</h1>
                <p className="text-lg text-gray-300 mb-6">Bem-vindo, <span className="font-semibold text-white">{seller.name}</span>!</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-gray-700/50 p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Seu Saldo</p>
                        <p className="text-4xl font-bold text-green-400">R$ {seller.balance.toFixed(2)}</p>
                    </div>
                    <div className="bg-gray-700/50 p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Seus Clientes</p>
                        <p className="text-4xl font-bold text-white">{affiliatedCount}</p>
                    </div>
                    <div className="bg-gray-700/50 p-6 rounded-lg">
                        <p className="text-gray-400 text-sm">Sua Comissão (Rodada)</p>
                        <p className="text-4xl font-bold text-orange-400">R$ {commission.toFixed(2)}</p>
                    </div>
                </div>
                 <p className="text-sm text-gray-500 mt-8">
                    Sua comissão é calculada com base nas apostas feitas pelos clientes que você indicou.
                </p>
            </div>
            
            <SellerCommissionStatement />
        </div>
    );
};

const AdminNotifications: React.FC = () => {
    const { sendNotification } = useAppContext();

    const handleNewRound = () => {
        sendNotification('Nova Rodada Aberta!', {
            body: 'As apostas para a nova rodada já estão disponíveis. Faça seu palpite!'
        });
        alert('Notificação de nova rodada enviada (se as permissões estiverem ativas).');
    };

    const handleBetsClosing = () => {
        sendNotification('Apostas Quase Encerrando!', {
            body: 'Atenção! O prazo para fazer suas apostas está terminando. Não perca!'
        });
        alert('Notificação de encerramento enviada (se as permissões estiverem ativas).');
    };

    return (
        <div className="bg-gray-800 p-4 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Enviar Notificações Globais</h2>
            <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={handleNewRound} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors">
                    Anunciar Nova Rodada
                </button>
                <button onClick={handleBetsClosing} className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-6 rounded-lg transition-colors">
                    Avisar Encerramento de Apostas
                </button>
            </div>
        </div>
    );
};


export default function App() {
    return (
        <AppProvider>
            <MainApp />
        </AppProvider>
    );
}

const MainApp: React.FC = () => {
    const { currentUser } = useAppContext();
    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <Header />
            <main className="container mx-auto p-4 md:p-8">
                {currentUser ? (
                    currentUser.role === 'admin' ? <AdminDashboard /> :
                    currentUser.role === 'seller' ? <SellerDashboard /> :
                    <UserDashboard />
                ) : (
                    <AuthScreen />
                )}
            </main>
        </div>
    );
};