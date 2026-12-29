import math, numpy as np, json
from fractions import Fraction as F
from pathlib import Path
from itertools import product
from numpy.testing import assert_allclose as eq
def check(a,b,tol=1e-10):
    eq(a,b,atol=tol,rtol=tol)
r=Path(__file__).parent
I=np.eye
rank=np.linalg.matrix_rank
det=np.linalg.det
for w in product(range(-2,3),repeat=4):
    B=I(4)+np.array(w)[:,None]
    check(det(B),1+sum(w))
    assert rank(B)==4-int(sum(w)==-1)
    if sum(w)==-1: check(B@w,0);check(B.sum(0),0)
B=I(4); B[3]+=1
check(np.linalg.solve(B,[1,2,3,7]),[1,2,3,.5])
A=np.array([[2,2,1,0],[3,2,-3,3],[-2,-3,0,-1],[-3,2,1,3],[2,0,0,0]])
check(det(A[:4]),-38)
check(A.T@[28,9,24,-1,-19],0)
assert rank(A)==4
print('625 common shifts, polynomial coefficients, class minor and range checked.')
A=np.array([[1,2],[1,3]])
for t in [3**.5,-3**.5]:
    v=np.array([1,(1+t)/2]);check(A@v,(2+t)*v)
M=np.array([[3,4],[2,1]])
check(M@[2,1],[10,5]);check(M@[1,-1],[-1,1]);check(M@M-4*M-5*I(2),0)
v=np.array([1,0,0])
rng=np.random.default_rng(698)
N=0
for j,a in enumerate([np.array([[1,1,2],[1,2,1],[2,1,1]])]+list(rng.integers(1,5,(200,3,3)))):
    k=np.array([v,a@v,a@a@v]).T
    if j==0:
        check(det(k),-5);check(a@np.ones(3),[4,4,4])
    if rank(k)!=3: continue
    c=np.linalg.solve(k,a@a@a@v)
    if j==0:check(c,[-4,1,4])
    check(np.poly(a),[1,*-c[::-1]])
    check(a@a@a-c[2]*a@a-c[1]*a-c[0]*I(3),0)
    N+=1
print('Eigenlines, both eigenvectors, cyclic cubics:',N,'full orbits and',201-N,'short orbits.')
m=[sum(F((-1)**k,k+j+1) for k in range(10)) for j in range(3)]
assert m==[F(1627,2520),F(7303,27720),F(4247,27720)]
assert [s/m[0] for s in m[1:]]==[F(7303,17897), F(4247,17897)]
x,w=np.polynomial.legendre.leggauss(240); t=(x+1)/2;w=w/2
f=t**2;g=t*np.cos(t);h=t**2*np.sin(t)
check(np.rad2deg(np.arccos(np.sum(f*g*w)/np.sqrt(np.sum(w*f*f)*np.sum(w*g*g)))),23.84978,1e-6)
f=t*np.exp(t)
B=np.stack([f,g],axis=1); c=np.linalg.lstsq(np.sqrt(w)[:,None]*B,np.sqrt(w)*h,rcond=None)[0]
check(B.T@(w*(h-B@c)),0)
k=np.arange(1,11)
s=.5*(-t[:,None])**k*np.sin(4*math.pi*t[:,None]/k)
u=s[:,::2]
check(s[:,0]@(s[:,1]*w),-1/(12*np.pi**2))
C=np.linalg.lstsq(np.sqrt(w)[:,None]*u,np.sqrt(w)[:,None]*s,rcond=None)[0]
check(C[:,::2],I(5));check(C[:,1],[.101891,-1.835363,9.117567,-15.733982,8.535733],6e-7)
z=s-u@C
check(u.T@(w[:,None]*z),0)
check(np.linalg.norm(np.sqrt(w)*z[:,1]),.00899187,5e-9)
P=np.zeros((10,10));P[::2,:]=C
check(P@P,P);assert rank(P)==5
truth=json.loads((r/'reference.json').read_text('utf8'))
check(C,truth['C'],2e-7)
check(s.T@(w[:,None]*s),truth['G'])
check(np.sqrt(np.diag(z.T@(w[:,None]*z))),truth['residual'],2e-10)
print('Exact moments, integral angle, continuous orthogonality, all 10 columns, norm, rank and idempotence checked.')
r=233**.5;check((1145-148*r)/(r-8),-148-3*(r+8)/13)
a=np.array([[-148j,-8-13j],[r,3+1j*(1145-148*r)/(r-8)]])
check(a@a.conj().T,a.conj().T@a)
l,q=np.linalg.eig(a);check(q.conj().T@q,I(2));check(q@np.diag(l)@q.conj().T,a)
check(np.sort_complex(l),[-6.09557-137.092j,9.09557-164.277j],1e-5)
for x in product([0,1,-1,1j,1+1j,2j],repeat=4):
 a,b,c,d=x;delta=a-d;m=np.array(x).reshape(2,2)
 assert np.allclose(m@m.conj().T,m.conj().T@m)==(abs(b)==abs(c) and delta*np.conj(c)==b*np.conj(delta))
print('Recorded spectral matrix and 1296 complex parameter cases checked.')


# October 20 and 22. Compare the extra factor with the missing eigenspace.
M=np.array([[1,1,0],[1,1,0],[0,0,1]])
P=4*M+4*M@M-3*M@M@M
check(P,np.diag([0,0,5]))
check(np.linalg.eigvalsh(M),[0,1,2])
check(np.sort(np.roots([-3,4,4,0])),[-2/3,0,2])
for z in product(range(-2,3),repeat=3):
    v=np.array(z)
    K=np.array([v,M@v,M@M@v]).T
    assert rank(K)==np.count_nonzero([z[0]+z[1],z[0]-z[1],z[2]])
    if rank(K)==3:check(np.linalg.solve(K,M@M@M@v),[0,-2,3])
print('October trial, missing direction, redundant root and 125 vectors verified.')
# December 10. Independent spectral calculation with a roundoff allowance.
for a,b,d in product(range(-5,6),repeat=3):
    T=np.array([[a,b],[b,d]])
    E,Q=np.linalg.eigh(T)
    ok=a>=0 and d>=0 and a*d>=b*b
    assert bool(E[0]>=-1e-12)==ok
    if ok:
        S=Q@np.diag(np.sqrt(np.maximum(0,E)))@Q.T
        check(S@S,T)
        h=np.sqrt(a*d-b*b)
        check(S,(T+h*I(2))/np.sqrt(a+d+2*h) if a+d else T,3e-8)
print('All 1,331 positivity tests and positive square roots verified.')
